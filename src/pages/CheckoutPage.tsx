import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CreditCard, MapPin, Lock } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import Button from '@/components/Button';
import Input from '@/components/Input';
import { orderAPI } from '@/services/api';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'react-hot-toast';

// Form validation schemas
const shippingSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  zipCode: z.string().min(5, 'ZIP code must be at least 5 digits'),
  country: z.string().min(1, 'Country is required')
});

const paymentSchema = z.object({
  cardNumber: z.string().min(16, 'Card number must be 16 digits'),
  cardHolder: z.string().min(1, 'Card holder name is required'),
  expiryMonth: z.string().min(1, 'Expiry month is required'),
  expiryYear: z.string().min(1, 'Expiry year is required'),
  cvv: z.string().min(3, 'CVV must be at least 3 digits').max(4, 'CVV must be at most 4 digits')
});

type ShippingFormData = z.infer<typeof shippingSchema>;
type PaymentFormData = z.infer<typeof paymentSchema>;

const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { items: cartItems, clearCart } = useCartStore();
  const { user } = useAuthStore();
  
  const [currentStep, setCurrentStep] = useState<'shipping' | 'payment' | 'review'>('shipping');
  const [shippingData, setShippingData] = useState<ShippingFormData | null>(null);

  // Form hooks
  const shippingForm = useForm<ShippingFormData>({
    resolver: zodResolver(shippingSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'United States'
    }
  });

  const paymentForm = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema)
  });

  // Fetch cart products for order summary
  const {
    isLoading: cartProductsLoading
  } = useQuery({
    queryKey: ['checkout-products', cartItems.map(item => item.productId)],
    queryFn: async () => {
      // This would normally fetch product details
      // For now, return mock data
      return cartItems.map(item => ({
        id: item.productId,
        name: `Product ${item.productId}`,
        price: 29.99,
        image: '/placeholder-product.jpg'
      }));
    },
    enabled: cartItems.length > 0
  });

  // Place order mutation
  const placeOrderMutation = useMutation({
    mutationFn: (orderData: any) => orderAPI.createOrder(orderData),
    onSuccess: (order) => {
      clearCart();
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success('Order placed successfully!');
      navigate(`/orders/${order.id}`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to place order');
    }
  });

  const handleShippingSubmit = (data: ShippingFormData) => {
    setShippingData(data);
    setCurrentStep('payment');
  };

  const handlePaymentSubmit = (data: PaymentFormData) => {
    if (!shippingData) return;

    const orderData = {
      items: cartItems,
      shipping: shippingData,
      payment: data,
      total: calculateTotal()
    };

    placeOrderMutation.mutate(orderData);
  };

  const handleBackToShipping = () => {
    setCurrentStep('shipping');
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + (29.99 * item.quantity), 0);
  };

  const calculateShipping = () => {
    const subtotal = calculateSubtotal();
    return subtotal > 50 ? 0 : 5.99;
  };

  const calculateTax = () => {
    return calculateSubtotal() * 0.08;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateShipping() + calculateTax();
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Your cart is empty</h2>
          <p className="text-gray-600 mb-4">Add some items to your cart before checkout.</p>
          <Button onClick={() => navigate('/products')}>
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }

  if (cartProductsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Checkout</h1>
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 ${currentStep === 'shipping' ? 'text-indigo-600' : 'text-gray-400'}`}>
              <MapPin size={20} />
              <span className="font-medium">Shipping</span>
            </div>
            <div className="w-8 h-px bg-gray-300" />
            <div className={`flex items-center gap-2 ${currentStep === 'payment' ? 'text-indigo-600' : 'text-gray-400'}`}>
              <CreditCard size={20} />
              <span className="font-medium">Payment</span>
            </div>
            <div className="w-8 h-px bg-gray-300" />
            <div className={`flex items-center gap-2 ${currentStep === 'review' ? 'text-indigo-600' : 'text-gray-400'}`}>
              <Lock size={20} />
              <span className="font-medium">Review</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6">
              {currentStep === 'shipping' && (
                <form onSubmit={shippingForm.handleSubmit(handleShippingSubmit)}>
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">Shipping Information</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <Input
                      label="First Name"
                      {...shippingForm.register('firstName')}
                      error={shippingForm.formState.errors.firstName?.message}
                    />
                    <Input
                      label="Last Name"
                      {...shippingForm.register('lastName')}
                      error={shippingForm.formState.errors.lastName?.message}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <Input
                      label="Email"
                      type="email"
                      {...shippingForm.register('email')}
                      error={shippingForm.formState.errors.email?.message}
                    />
                    <Input
                      label="Phone"
                      type="tel"
                      {...shippingForm.register('phone')}
                      error={shippingForm.formState.errors.phone?.message}
                    />
                  </div>

                  <Input
                    label="Address"
                    {...shippingForm.register('address')}
                    error={shippingForm.formState.errors.address?.message}
                    className="mb-6"
                  />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Input
                      label="City"
                      {...shippingForm.register('city')}
                      error={shippingForm.formState.errors.city?.message}
                    />
                    <Input
                      label="State"
                      {...shippingForm.register('state')}
                      error={shippingForm.formState.errors.state?.message}
                    />
                    <Input
                      label="ZIP Code"
                      {...shippingForm.register('zipCode')}
                      error={shippingForm.formState.errors.zipCode?.message}
                    />
                  </div>

                  <Input
                    label="Country"
                    {...shippingForm.register('country')}
                    error={shippingForm.formState.errors.country?.message}
                    className="mb-6"
                  />

                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                  >
                    Continue to Payment
                  </Button>
                </form>
              )}

              {currentStep === 'payment' && (
                <form onSubmit={paymentForm.handleSubmit(handlePaymentSubmit)}>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">Payment Information</h2>
                    <button
                      type="button"
                      onClick={handleBackToShipping}
                      className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                    >
                      Back to Shipping
                    </button>
                  </div>

                  <Input
                    label="Card Number"
                    placeholder="1234 5678 9012 3456"
                    {...paymentForm.register('cardNumber')}
                    error={paymentForm.formState.errors.cardNumber?.message}
                    className="mb-6"
                  />

                  <Input
                    label="Card Holder Name"
                    placeholder="John Doe"
                    {...paymentForm.register('cardHolder')}
                    error={paymentForm.formState.errors.cardHolder?.message}
                    className="mb-6"
                  />

                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Month</label>
                      <select
                        {...paymentForm.register('expiryMonth')}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        <option value="">MM</option>
                        {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                          <option key={month} value={month.toString().padStart(2, '0')}>
                            {month.toString().padStart(2, '0')}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Year</label>
                      <select
                        {...paymentForm.register('expiryYear')}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        <option value="">YYYY</option>
                        {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() + i).map(year => (
                          <option key={year} value={year}>
                            {year}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Input
                      label="CVV"
                      placeholder="123"
                      {...paymentForm.register('cvv')}
                      error={paymentForm.formState.errors.cvv?.message}
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    loading={placeOrderMutation.isPending}
                  >
                    Place Order
                  </Button>
                </form>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
              
              {/* Cart Items */}
              <div className="space-y-4 mb-6">
                {cartItems.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3">
                    <div className="w-12 h-12 flex-shrink-0">
                      <img
                        src="/placeholder-product.jpg"
                        alt="Product"
                        className="w-full h-full object-cover rounded"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        Product {item.productId}
                      </p>
                      <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-medium text-gray-900">
                      ${(29.99 * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t border-gray-200 pt-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="text-gray-900">${calculateSubtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Shipping</span>
                  <span className="text-gray-900">
                    {calculateShipping() === 0 ? 'Free' : `$${calculateShipping().toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax</span>
                  <span className="text-gray-900">${calculateTax().toFixed(2)}</span>
                </div>
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between text-lg font-semibold">
                    <span className="text-gray-900">Total</span>
                    <span className="text-gray-900">${calculateTotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Security Info */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Lock size={16} className="text-green-600" />
                  <span className="text-sm font-medium text-gray-900">Secure Checkout</span>
                </div>
                <p className="text-xs text-gray-600">
                  Your payment information is encrypted and secure. We never store your credit card details.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
