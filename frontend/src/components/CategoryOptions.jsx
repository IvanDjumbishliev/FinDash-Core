import PropTypes from "prop-types";
import { categoryOptions } from "../categories";

export default function CategoryOptions({ categories }) {
  return categoryOptions(categories).map(({ value, label }) => <option key={value} value={value}>{label}</option>);
}

CategoryOptions.propTypes = { categories: PropTypes.array };
