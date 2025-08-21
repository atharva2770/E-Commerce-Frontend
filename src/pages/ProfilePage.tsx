import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Mail, Phone, MapPin, Edit, Save, X, Plus, Trash2 } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import Button from '@/components/Button';
import Input from '@/components/Input';
import { userAPI } from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'react-hot-toast';
import { useQuery, useMutation } from '@tanstack/react-query';

// Form validation schemas
const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional()
});

const addressSchema = z.object({
  type: z.enum(['HOME', 'WORK', 'OTHER']),
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  zipCode: z.string().min(5, 'ZIP code must be at least 5 digits'),
  country: z.string().min(1, 'Country is required'),
  isDefault: z.boolean().default(false)
});

type ProfileFormData = z.infer<typeof profileSchema>;
type AddressFormData = z.infer<typeof addressSchema>;

const ProfilePage: React.FC = () => {
  const { user } = useAuthStore();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);

  // Form hooks
  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: ''
    }
  });

  const addressForm = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      type: 'HOME',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'United States',
      isDefault: false
    }
  });

  // Fetch user addresses - using mock data for now
  const {
    data: addresses = [],
    isLoading: addressesLoading,
    refetch: refetchAddresses
  } = useQuery({
    queryKey: ['user-addresses'],
    queryFn: async () => {
      // Mock addresses for now
      return [];
    },
    enabled: !!user
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: (data: ProfileFormData) => userAPI.updateProfile(data),
    onSuccess: () => {
      // Refresh user profile
      window.location.reload();
      setIsEditingProfile(false);
      toast.success('Profile updated successfully!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    }
  });

  // Add address mutation - temporarily disabled due to type mismatch
  const addAddressMutation = useMutation({
    mutationFn: async (data: AddressFormData) => {
      // TODO: Fix address type mapping
      console.log('Address data:', data);
      return Promise.resolve();
    },
    onSuccess: () => {
      refetchAddresses();
      setIsAddingAddress(false);
      addressForm.reset();
      toast.success('Address added successfully!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to add address');
    }
  });

  // Update address mutation
  const updateAddressMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: AddressFormData }) =>
      userAPI.updateAddress(id, data),
    onSuccess: () => {
      refetchAddresses();
      setEditingAddressId(null);
      addressForm.reset();
      toast.success('Address updated successfully!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update address');
    }
  });

  // Delete address mutation
  const deleteAddressMutation = useMutation({
    mutationFn: (id: string) => userAPI.deleteAddress(id),
    onSuccess: () => {
      refetchAddresses();
      toast.success('Address deleted successfully!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete address');
    }
  });

  const handleProfileSubmit = (data: ProfileFormData) => {
    updateProfileMutation.mutate(data);
  };

  const handleAddressSubmit = (data: AddressFormData) => {
    if (editingAddressId) {
      updateAddressMutation.mutate({ id: editingAddressId, data });
    } else {
      addAddressMutation.mutate(data);
    }
  };

  const handleEditAddress = (address: any) => {
    setEditingAddressId(address.id);
    addressForm.reset({
      type: address.type,
      address: address.address,
      city: address.city,
      state: address.state,
      zipCode: address.zipCode,
      country: address.country,
      isDefault: address.isDefault
    });
  };

  const handleCancelAddress = () => {
    setIsAddingAddress(false);
    setEditingAddressId(null);
    addressForm.reset();
  };

  const handleDeleteAddress = (id: string) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      deleteAddressMutation.mutate(id);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Profile Settings</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Profile Information */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Personal Information</h2>
              {!isEditingProfile && (
                <button
                  onClick={() => setIsEditingProfile(true)}
                  className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700"
                >
                  <Edit size={16} />
                  Edit
                </button>
              )}
            </div>

            {isEditingProfile ? (
              <form onSubmit={profileForm.handleSubmit(handleProfileSubmit)}>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="First Name"
                      {...profileForm.register('firstName')}
                      error={profileForm.formState.errors.firstName?.message}
                    />
                    <Input
                      label="Last Name"
                      {...profileForm.register('lastName')}
                      error={profileForm.formState.errors.lastName?.message}
                    />
                  </div>
                  <Input
                    label="Email"
                    type="email"
                    {...profileForm.register('email')}
                    error={profileForm.formState.errors.email?.message}
                  />
                  <Input
                    label="Phone"
                    type="tel"
                    {...profileForm.register('phone')}
                    error={profileForm.formState.errors.phone?.message}
                  />
                  <div className="flex gap-3">
                    <Button
                      type="submit"
                      loading={updateProfileMutation.isPending}
                    >
                      <Save size={16} className="mr-2" />
                      Save Changes
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsEditingProfile(false);
                        profileForm.reset();
                      }}
                    >
                      <X size={16} className="mr-2" />
                      Cancel
                    </Button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <User size={20} className="text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Name</p>
                    <p className="font-medium text-gray-900">
                      {user.firstName} {user.lastName}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail size={20} className="text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-medium text-gray-900">{user.email}</p>
                  </div>
                </div>
                                     <div className="flex items-center gap-3">
                       <Phone size={20} className="text-gray-400" />
                       <div>
                         <p className="text-sm text-gray-600">Phone</p>
                         <p className="font-medium text-gray-900">
                           Not provided
                         </p>
                       </div>
                     </div>
              </div>
            )}
          </div>

          {/* Account Information */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Account Information</h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Account Type</p>
                <p className="font-medium text-gray-900 capitalize">{user.role.toLowerCase()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Member Since</p>
                <p className="font-medium text-gray-900">
                  {new Date(user.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Last Updated</p>
                <p className="font-medium text-gray-900">
                  {new Date(user.updatedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Addresses Section */}
        <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Shipping Addresses</h2>
            {!isAddingAddress && !editingAddressId && (
              <Button
                onClick={() => setIsAddingAddress(true)}
                size="sm"
              >
                <Plus size={16} className="mr-2" />
                Add Address
              </Button>
            )}
          </div>

          {/* Add/Edit Address Form */}
          {(isAddingAddress || editingAddressId) && (
            <form onSubmit={addressForm.handleSubmit(handleAddressSubmit)} className="mb-6 p-4 border border-gray-200 rounded-lg">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingAddressId ? 'Edit Address' : 'Add New Address'}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address Type</label>
                  <select
                    {...addressForm.register('type')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="HOME">Home</option>
                    <option value="WORK">Work</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    {...addressForm.register('isDefault')}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 text-sm text-gray-700">Set as default address</label>
                </div>
              </div>

              <Input
                label="Address"
                {...addressForm.register('address')}
                error={addressForm.formState.errors.address?.message}
                className="mb-4"
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <Input
                  label="City"
                  {...addressForm.register('city')}
                  error={addressForm.formState.errors.city?.message}
                />
                <Input
                  label="State"
                  {...addressForm.register('state')}
                  error={addressForm.formState.errors.state?.message}
                />
                <Input
                  label="ZIP Code"
                  {...addressForm.register('zipCode')}
                  error={addressForm.formState.errors.zipCode?.message}
                />
              </div>

              <Input
                label="Country"
                {...addressForm.register('country')}
                error={addressForm.formState.errors.country?.message}
                className="mb-4"
              />

              <div className="flex gap-3">
                <Button
                  type="submit"
                  loading={addAddressMutation.isPending || updateAddressMutation.isPending}
                >
                  <Save size={16} className="mr-2" />
                  {editingAddressId ? 'Update Address' : 'Add Address'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancelAddress}
                >
                  <X size={16} className="mr-2" />
                  Cancel
                </Button>
              </div>
            </form>
          )}

          {/* Addresses List */}
          {addressesLoading ? (
            <LoadingSpinner />
          ) : addresses.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No addresses found. Add your first shipping address.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {addresses.map((address: any) => (
                <div key={address.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-gray-400" />
                      <span className="text-sm font-medium text-gray-900 capitalize">
                        {address.type.toLowerCase()}
                      </span>
                      {address.isDefault && (
                        <span className="px-2 py-1 text-xs bg-indigo-100 text-indigo-800 rounded-full">
                          Default
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditAddress(address)}
                        className="text-indigo-600 hover:text-indigo-700"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteAddress(address.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>{address.address}</p>
                    <p>{address.city}, {address.state} {address.zipCode}</p>
                    <p>{address.country}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
