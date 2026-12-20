import { menuItems } from "../data/menu.mjs";
import { MAX_CART_QUANTITY } from "./cart.mjs";

export function validateOrder(data) {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid order data");
  }

  const customerName =
    typeof data.customerName === "string"
      ? data.customerName.trim()
      : "";

  const phone =
    typeof data.phone === "string"
      ? data.phone.trim()
      : "";

  const deliveryAddress =
    typeof data.deliveryAddress === "string"
      ? data.deliveryAddress.trim()
      : "";

  if (customerName.length < 2 || customerName.length > 100) {
    throw new Error("Invalid customer name");
  }

  if (!/^\+?[0-9]{10,15}$/.test(phone)) {
    throw new Error("Invalid phone number");
  }

  if (deliveryAddress.length < 5 || deliveryAddress.length > 500) {
    throw new Error("Invalid delivery address");
  }

  if (
    !Array.isArray(data.items) ||
    data.items.length === 0 ||
    data.items.length > menuItems.length
  ) {
    throw new Error("Invalid cart items");
  }

  const seen = new Set();

  const items = data.items.map((item) => {
    if (!item || typeof item !== "object") {
      throw new Error("Invalid item");
    }

    const dish = menuItems.find(
      (dish) => dish.id === item.id
    );

    if (!dish) {
      throw new Error("Dish not found");
    }

    if (seen.has(dish.id)) {
      throw new Error("Duplicate dish");
    }

    seen.add(dish.id);

    if (
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > MAX_CART_QUANTITY
    ) {
      throw new Error("Invalid quantity");
    }

    return {
      dishId: String(dish.id),
      dishName: dish.name,
      quantity: item.quantity,
      unitPrice: dish.price,
    };
  });

  const totalAmount = items.reduce(
    (total, item) =>
      total + item.unitPrice * item.quantity,
    0
  );

  return {
    customerName,
    phone,
    deliveryAddress,
    items,
    totalAmount,
  };
}