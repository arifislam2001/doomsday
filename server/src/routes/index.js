const express = require("express");
const ApiResponse = require("../utils/ApiResponse");

const router = express.Router();

// Health check endpoint
router.get("/health", (_req, res) => {
  res
    .status(200)
    .json(new ApiResponse(200, { status: "ok" }, "Server is running"));
});

// Mount feature module routes here as each module is implemented:
router.use("/auth", require("../modules/auth/auth.routes"));
// router.use("/users", require("../modules/users/users.routes"));
// router.use("/categories", require("../modules/categories/categories.routes"));
// router.use("/products", require("../modules/products/products.routes"));
// router.use("/cart", require("../modules/cart/cart.routes"));
// router.use("/wishlist", require("../modules/wishlist/wishlist.routes"));
// router.use("/coupons", require("../modules/coupons/coupons.routes"));
// router.use("/addresses", require("../modules/addresses/addresses.routes"));
// router.use("/orders", require("../modules/orders/orders.routes"));
// router.use("/payments", require("../modules/payments/payments.routes"));
// router.use("/reviews", require("../modules/reviews/reviews.routes"));
// router.use("/inventory", require("../modules/inventory/inventory.routes"));
// router.use("/shipping", require("../modules/shipping/shipping.routes"));
// router.use("/notifications", require("../modules/notifications/notifications.routes"));

module.exports = router;
