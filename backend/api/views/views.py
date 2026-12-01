from decimal import Decimal

from django.contrib.auth.models import User
from django.db import IntegrityError, transaction
from django.db.models import Sum
from rest_framework import filters, generics, serializers
from rest_framework.pagination import LimitOffsetPagination
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from api.models import Category, Transaction
from api.serializers import CategorySerializer, TransactionSerializer, UserSerializer
from api.throttles import SensitiveEndpointThrottle


class GetProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # converts username from json to string
        user = str(request.user)
        return Response(user, status=200)


class CreateUserView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [SensitiveEndpointThrottle]
    throttle_scope = "registration"

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "id": user.id,
                "username": user.username,
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            },
            status=201,
        )


class TransactionPagination(LimitOffsetPagination):
    max_limit = 100


class TransactionListView(generics.ListCreateAPIView):
    pagination_class = TransactionPagination
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ["timestamp", "id"]
    ordering = ["-timestamp", "-id"]

    def get_queryset(self):
        user = self.request.user
        queryset = Transaction.objects.filter(user=user).select_related("custom_category")
        if self.request.query_params.get("imported") == "true":
            queryset = queryset.filter(statement_import__isnull=False)
        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class TransactionDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TransactionSerializer
    http_method_names = ["get", "patch", "delete", "head", "options"]

    def get_queryset(self):
        return Transaction.objects.filter(user=self.request.user).select_related("custom_category")


class TransactionStatsView(APIView):
    def get(self, request):
        expenses = (
            Transaction.objects.filter(user=request.user, amount__lt=0)
            .values("category", "custom_category_id", "custom_category__name", "currency")
            .annotate(total_amount=Sum("amount"))
            .order_by("currency", "category", "custom_category_id")
        )
        return Response([
            {
                "category": f"custom:{row['custom_category_id']}" if row["custom_category_id"] else row["category"],
                "category_label": row["custom_category__name"] or Transaction.Category(row["category"]).label,
                "currency": row["currency"],
                "amount": str(-row["total_amount"].quantize(Decimal("0.01"))),
            }
            for row in expenses
        ])


class OwnedCategoryView(generics.GenericAPIView):
    serializer_class = CategorySerializer
    pagination_class = None

    def get_queryset(self):
        return Category.objects.filter(owner=self.request.user)

    def save_category(self, serializer):
        try:
            with transaction.atomic():
                serializer.save(owner=self.request.user)
        except IntegrityError as error:
            raise serializers.ValidationError({"name": "You already have a category with this name."}) from error


class CategoryListView(generics.ListCreateAPIView, OwnedCategoryView):
    def perform_create(self, serializer):
        self.save_category(serializer)


class CategoryDetailView(generics.RetrieveUpdateDestroyAPIView, OwnedCategoryView):
    http_method_names = ["get", "patch", "delete", "head", "options"]

    def perform_update(self, serializer):
        self.save_category(serializer)

    def perform_destroy(self, instance):
        with transaction.atomic():
            User.objects.select_for_update().get(pk=self.request.user.pk)
            instance.delete()
