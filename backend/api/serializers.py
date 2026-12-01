from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.db import transaction

from rest_framework import serializers

from .models import Category, Transaction


class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)

    def validate(self, attrs):
        try:
            validate_password(attrs["password"], user=User(username=attrs["username"]))
        except ValidationError as error:
            raise serializers.ValidationError({"password": error.messages}) from None
        return attrs

    class Meta:
        model = User
        fields = ["id", "username", "password"]

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user


class StrictBooleanField(serializers.BooleanField):
    def to_internal_value(self, data):
        if type(data) is not bool:
            self.fail("invalid", input=data)
        return data


def category_token(instance):
    return f"custom:{instance.custom_category_id}" if instance.custom_category_id else instance.category


def category_fields(token, owned_ids):
    if token in Transaction.Category.values:
        return {"category": token, "custom_category_id": None}
    prefix, _, pk = token.partition(":")
    if prefix == "custom" and pk.isascii() and pk.isdecimal() and len(pk) <= 19 and int(pk) in owned_ids:
        return {"category": Transaction.Category.GENERAL, "custom_category_id": int(pk)}
    raise serializers.ValidationError("Choose an available category.")


class CategoryField(serializers.CharField):
    def __init__(self, **kwargs):
        super().__init__(max_length=50, **kwargs)

    def to_internal_value(self, data):
        value = super().to_internal_value(data)
        if value in Transaction.Category.values:
            return value
        owned_ids = self.context.get("owned_category_ids")
        if owned_ids is None:
            owned_ids = set(Category.objects.filter(owner=self.context["request"].user).values_list("pk", flat=True))
            self.context["owned_category_ids"] = owned_ids
        fields = category_fields(value, owned_ids)
        pk = fields["custom_category_id"]
        return f"custom:{pk}" if pk else fields["category"]

    def get_attribute(self, instance):
        return category_token(instance)


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name"]

    def validate_name(self, value):
        owner = self.context["request"].user
        if value.casefold() in {item.casefold() for item in Transaction.Category.values}:
            raise serializers.ValidationError("This name is reserved for a built-in category.")
        if Category.objects.filter(owner=owner, name__iexact=value).exclude(pk=getattr(self.instance, "pk", None)).exists():
            raise serializers.ValidationError("You already have a category with this name.")
        return value


class CategorizedSerializer(serializers.ModelSerializer):
    category = CategoryField()

    def validate(self, attrs):
        if "category" in attrs:
            token = attrs.pop("category")
            # CategoryField has already validated ownership.
            owned_ids = {int(token.split(":")[1])} if token.startswith("custom:") else set()
            attrs.update(category_fields(token, owned_ids))
        return attrs

    def save(self, **kwargs):
        pk = self.validated_data.get("custom_category_id")
        if pk is None:
            return super().save(**kwargs)
        owner = self.context["request"].user
        with transaction.atomic():
            User.objects.select_for_update().get(pk=owner.pk)
            if not Category.objects.filter(pk=pk, owner=owner).exists():
                raise serializers.ValidationError({"category": "Choose an available category."})
            return super().save(**kwargs)


class TransactionSerializer(CategorizedSerializer):
    category_label = serializers.SerializerMethodField()
    imported = serializers.SerializerMethodField()

    def get_imported(self, instance) -> bool:
        return instance.statement_import_id is not None

    def get_category_label(self, instance) -> str:
        return instance.custom_category.name if instance.custom_category_id else instance.get_category_display()

    currency = serializers.RegexField(r"\A[A-Za-z]{3}\Z", default="USD")
    particulars = serializers.CharField(max_length=1024)

    def validate_currency(self, value):
        return value.upper()

    class Meta:
        model = Transaction
        fields = ["id", "amount", "category", "timestamp", "particulars", "currency", "merchant", "category_label", "imported"]
        read_only_fields = ["merchant"]
