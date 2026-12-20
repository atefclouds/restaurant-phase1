export const MAX_CART_QUANTITY = 99;

export function addToCart(cart, dish) {
  const existingItem = cart.find(
    (item) => item.id === dish.id
  );

  if (existingItem) {
    return updateQuantity(
      cart,
      dish.id,
      existingItem.quantity + 1
    );
  }

  return [...cart, { ...dish, quantity: 1 }];
}

export function removeFromCart(cart, id) {
  return cart.filter((item) => item.id !== id);
}

export function updateQuantity(cart, id, quantity) {
  if (!Number.isSafeInteger(quantity) || quantity > MAX_CART_QUANTITY) {
    return cart;
  }
  if (quantity <= 0) {
    return removeFromCart(cart, id);
  }

  return cart.map((item) =>
    item.id === id ? { ...item, quantity } : item
  );
}

export function getCartTotal(cart) {
  return cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
}

export function getCartCount(cart) {
  return cart.reduce(
    (count, item) => count + item.quantity,
    0
  );
}
