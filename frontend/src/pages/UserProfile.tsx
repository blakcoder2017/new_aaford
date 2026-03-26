import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { User, Mail, Shield, Calendar, Edit, Eye, EyeOff, Lock } from 'lucide-react'; // Import Lock, Eye, EyeOff
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RootState, AppDispatch } from '../store/store';
import { updateUserProfile, updateMyPassword } from '../store/slices/profileSlice'; 
import { fetchAuthUser } from '@/store/slices/authSlice';
import { useToast } from "@/components/ui/use-toast";

const UserProfile: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user, loading, error, } = useSelector((state: RootState) => state.auth);
  const { toast } = useToast();

  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });

  // --- NEW: Password change related state ---
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false); // For current password field
  const [showNewPassword, setShowNewPassword] = useState(false); // For new password fields
  // --- END NEW ---


  // Fetch user profile on component mount
  useEffect(() => {
    if (!user) {
      dispatch(fetchAuthUser()); // No ID needed for /users/me endpoint
    }
  }, [dispatch, user]);

  // Populate formData when user data is loaded or changes in Redux store
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
      });
      // Reset password fields when user data changes (e.g., after successful save or cancel)
      resetPasswordFields();
    }
  }, [user]);

  // --- Handlers ---
  console.log('user', user)

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const resetPasswordFields = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setShowCurrentPassword(false);
    setShowNewPassword(false);
  };


  const handleSave = async () => {
    // Ensure we have a user to operate on and they are authenticated
    if (!user || !user?.id) {
      toast({
        title: "Error",
        description: "User not identified for update.",
        variant: "destructive",
      });
      return;
    }

    let profileUpdateSuccess = true;
    let passwordUpdateSuccess = true;
    const profileChanged = formData.name !== user.name || formData.email !== user.email;
    const passwordAttempted = !!newPassword;

    // 1. Update Profile (Name, Email) if changes detected
    if (profileChanged) {
      const profileResultAction = await dispatch(updateUserProfile({ ...formData, userId: user.id }));
      if (!updateUserProfile.fulfilled.match(profileResultAction)) {
        profileUpdateSuccess = false;
        toast({
          title: "Profile Update Failed",
          description: `Failed to update name/email: ${profileResultAction.payload || error || 'Unknown error'}`,
          variant: "destructive",
        });
      }
    }

    // 2. Update Password (if new password provided)
    if (passwordAttempted) {
      if (!currentPassword) {
        toast({
          title: "Password Change Failed",
          description: "Current password is required to set a new password.",
          variant: "destructive",
        });
        passwordUpdateSuccess = false;
        // Do not return here if profile update also needs to be processed
      } else if (newPassword !== confirmNewPassword) {
        toast({
          title: "Password Change Failed",
          description: "New password and confirmation do not match.",
          variant: "destructive",
        });
        passwordUpdateSuccess = false;
        // Do not return here if profile update also needs to be processed
      } else {
        const passwordResultAction = await dispatch(updateMyPassword({
          userId: user.id,
          currentPassword,
          newPassword
        }));
        if (!updateMyPassword.fulfilled.match(passwordResultAction)) {
          passwordUpdateSuccess = false;
          toast({
            title: "Password Change Failed",
            description: `Failed to change password: ${passwordResultAction.payload || 'Unknown error'}`,
            variant: "destructive",
          });
        } else {
          toast({
            title: "Password Changed",
            description: "Your password has been successfully updated.",
            variant: "default",
          });
          resetPasswordFields(); // Clear password fields on successful change
        }
      }
    }

    // Final feedback and exit editing mode
    if ((profileChanged && profileUpdateSuccess) || (passwordAttempted && passwordUpdateSuccess)) {
        toast({
          title: "Update Complete",
          description: "Your profile information and/or password have been updated.",
          variant: "default",
        });
        setEditing(false); // Exit editing mode
    } else if (!profileChanged && !passwordAttempted) {
        // No changes were made, just exit editing
        setEditing(false);
    }
    // If only one failed, or both failed, toasts already showed specific errors, remain in edit mode.
  };

  const handleCancelEdit = () => {
    setEditing(false);
    // Revert form data to the current user's data from Redux store
    if (user) {
      setFormData({ name: user.name, email: user.email });
    }
    resetPasswordFields(); // Clear all password fields on cancel
  };

  // --- Render Logic ---

  if (loading && !user) { // Show initial loading spinner
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Loading user profile...</p>
      </div>
    );
  }

  if (error) { // Show error message if fetch failed
    return (
      <div className="flex items-center justify-center h-64 text-red-500">
        <p>Error loading profile: {error}</p>
        {/* Pass no args to fetchUserProfile as it gets current user's data */}
        <Button onClick={() => dispatch(fetchAuthUser())} className="ml-4">Retry</Button>
      </div>
    );
  }

  if (!user) { // If not loading and no user, indicates initial state or fetch failed silently
     return (
        <div className="flex items-center justify-center h-64 text-gray-500">
            <p>No user data available. Please log in.</p>
        </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Profile</h1>
          <p className="text-gray-600">Manage your account information</p>
        </div>
        <Button
          onClick={() => editing ? handleSave() : setEditing(true)}
          className="flex items-center space-x-2"
          disabled={loading} // Disable button while saving
        >
          <Edit className="w-4 h-4" />
          <span>{editing ? 'Save Changes' : 'Edit Profile'}</span>
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
            <User className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{user.name}</h2>
            <p className="text-gray-600">{user.role}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Username (Name) */}
          <div>
            <Label htmlFor="name">Username</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                id="name"
                value={formData.name}
                onChange={handleFormChange}
                className="pl-10"
                disabled={!editing || loading}
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={handleFormChange}
                className="pl-10"
                disabled={!editing || loading}
              />
            </div>
          </div>

          {/* Role (Always Disabled) */}
          <div>
            <Label htmlFor="role">Role</Label>
            <div className="relative">
              <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                id="role"
                value={user.role}
                className="pl-10"
                disabled
              />
            </div>
          </div>

          {/* Account Created Date (Always Disabled) */}
   

          {/* --- NEW: Password Change Fields (Only visible when editing) --- */}
          {editing && (
            <>
              <div className="col-span-1 md:col-span-2 space-y-4 pt-4 border-t border-gray-200 mt-6">
                <h3 className="text-lg font-semibold text-gray-800">Change Password</h3>
                {/* Current Password */}
                <div>
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      id="currentPassword"
                      type={showCurrentPassword ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="pl-10 pr-10"
                      disabled={loading}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowCurrentPassword((prev) => !prev)}
                      className="absolute right-0 top-1/2 -translate-y-1/2 h-full px-3 py-1 flex items-center justify-center"
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="w-4 h-4 text-gray-500" />
                      ) : (
                        <Eye className="w-4 h-4 text-gray-500" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <Label htmlFor="newPassword">New Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      id="newPassword"
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="pl-10 pr-10"
                      disabled={loading}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="absolute right-0 top-1/2 -translate-y-1/2 h-full px-3 py-1 flex items-center justify-center"
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-4 h-4 text-gray-500" />
                      ) : (
                        <Eye className="w-4 h-4 text-gray-500" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Confirm New Password */}
                <div>
                  <Label htmlFor="confirmNewPassword">Confirm New Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      id="confirmNewPassword"
                      type={showNewPassword ? 'text' : 'password'}
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="pl-10 pr-10"
                      disabled={loading}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="absolute right-0 top-1/2 -translate-y-1/2 h-full px-3 py-1 flex items-center justify-center"
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-4 h-4 text-gray-500" />
                      ) : (
                        <Eye className="w-4 h-4 text-gray-500" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
          {/* --- END NEW: Password Change Fields --- */}
        </div>

        {editing && (
          <div className="mt-6 flex space-x-4">
            <Button onClick={handleSave} disabled={loading}>Save Changes</Button>
            <Button variant="outline" onClick={handleCancelEdit} disabled={loading}>
              Cancel
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
