
// import React, { useState, useEffect, useCallback } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import { UserCog, Plus, Search, Eye, EyeOff, Edit, Trash2 } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Label } from '@/components/ui/label';
// import { RootState, AppDispatch } from '../store/store';
// import { fetchUsers, createUser, deleteUser, updateUser } from '../store/slices/usersSlice';
// import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
// import { useToast } from "@/components/ui/use-toast";
// import { fetchAuthUser } from '@/store/slices/authSlice';
// // Helper for generating random passwords
// const generateRandomPassword = (length = 12) => {
//   const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=';
//   let password = '';
//   for (let i = 0; i < length; i++) {
//     password += chars.charAt(Math.floor(Math.random() * chars.length));
//   }
//   return password;
// };

// const UserManagement = () => {
//   const dispatch = useDispatch<AppDispatch>();
//   const { users = [], loading, error} = useSelector((state: RootState) => state.users);
//   const { toast } = useToast();
//   const { user } = useSelector((state: RootState) => state.auth);

//   // --- Search State ---
//   const [searchTerm, setSearchTerm] = useState('');
//   const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

//   // --- Form State ---
//   const [showForm, setShowForm] = useState(false); // Controls visibility of the combined form
//   const [isEditing, setIsEditing] = useState(false); // True if editing, false if creating
//   const [currentFormData, setCurrentFormData] = useState({
//     id: '', // Only for editing existing users
//     name: '',
//     email: '',
//     role: 'User',
//     status: 'Active', // Default status for new users, or pre-filled for edit
//     password: '', // Only used for creating
//   });
//   const [showCreatePassword, setShowCreatePassword] = useState(false); // State for password visibility in create form

//   // --- Modals State ---
//   const [showPasswordModal, setShowPasswordModal] = useState(false);
//   const [generatedUserCredentials, setGeneratedUserCredentials] = useState<{ email: string; password?: string } | null>(null);
//   const [showViewModal, setShowViewModal] = useState(false);
//   const [viewingUser, setViewingUser] = useState<typeof users[0] | null>(null);


//   // --- Effects ---

//   // Debounce effect for search term
//   useEffect(() => {
//     const timeout = setTimeout(() => {
//       setDebouncedSearchTerm(searchTerm);
//     }, 500); // Debounce for 500ms
//     return () => clearTimeout(timeout);
//   }, [searchTerm]);

//    useEffect(() => {
//       if (!user) {
//         dispatch(fetchAuthUser()); // No ID needed for /users/me endpoint
//       }
//     }, [dispatch, user]);

  

//     const loggedId = user.id;

//   // Fetch users when debounced search term changes
//   useEffect(() => {
//     dispatch(fetchUsers({
//       filters: { searchTerm: debouncedSearchTerm }
//     }));
//   }, [dispatch, debouncedSearchTerm]);

//   // --- Handlers for Form Actions ---

//   const handleCreateNewClick = () => {
//     setIsEditing(false); // Set mode to create
//     setCurrentFormData({ // Reset form for new user
//       id: '',
//       name: '',
//       email: '',
//       role: 'User',
//       status: 'Active',
//       password: '',
//     });
//     setShowCreatePassword(false); // Reset password visibility
//     setShowForm(true); // Show the form
//   };

//   const handleGeneratePassword = () => {
//     const newPassword = generateRandomPassword();
//     setCurrentFormData((prev) => ({ ...prev, password: newPassword }));
//     setShowCreatePassword(true); // Automatically show generated password
//   };

//   const handleToggleCreatePasswordVisibility = () => { // Toggle visibility
//     setShowCreatePassword((prev) => !prev);
//   };

//   const handleEditClick = (user: typeof users[0]) => {
//     setIsEditing(true); // Set mode to edit
//     setCurrentFormData({ // Pre-fill form with user data, explicitly *omit* password
//       id: user.id,
//       name: user.name,
//       email: user.email,
//       role: user.role,
//       status: user.status,
//       password: '', // Ensure password field is empty and not sent for edit
//     });
//     setShowForm(true); // Show the form
//   };

//   const handleViewClick = (user: typeof users[0]) => {
//     setViewingUser(user);
//     setShowViewModal(true);
//   };

//   const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
//     const { id, value } = e.target;
//     setCurrentFormData((prev) => ({ ...prev, [id]: value }));
//   };

//   const handleSubmitForm = async () => {
//     if (isEditing) {
//       // Logic for updating user
//       if (!currentFormData.id) {
//         console.error("Attempted to update user without an ID.");
//         return;
//       }
//       const userDataToUpdate: Partial<typeof currentFormData> = {
//         name: currentFormData.name,
//         email: currentFormData.email,
//         role: currentFormData.role,
//         status: currentFormData.status,
//       };

//       const resultAction = await dispatch(updateUser({ userId: currentFormData.id, userData: userDataToUpdate }));
//       if (updateUser.fulfilled.match(resultAction)) {
//         toast({
//           title: "User Updated",
//           description: `User ${currentFormData.name} has been updated.`,
//           variant: "default",
//         });
//       } else {
//         toast({
//           title: "Update Failed",
//           description: `Could not update user ${currentFormData.name}. ${resultAction.payload || ''}`,
//           variant: "destructive",
//         });
//       }

//     } else {
//       // Logic for creating user
//       if (!currentFormData.email || !currentFormData.password || !currentFormData.name) {
//           toast({
//               title: "Missing Fields",
//               description: "Email, Username, and Password are required for new user creation.",
//               variant: "destructive",
//           });
//           return;
//       }
//       const resultAction = await dispatch(createUser(currentFormData));
//       if (createUser.fulfilled.match(resultAction)) {
//         toast({
//             title: "User Created",
//             description: "New user created successfully!",
//             variant: "default",
//         });
//         // Set credentials for modal display only if creation was successful
//         setGeneratedUserCredentials({
//             email: currentFormData.email,
//             password: currentFormData.password,
//         });
//         setShowPasswordModal(true); // Show the password modal
//       } else {
//         toast({
//             title: "Creation Failed",
//             description: `Could not create user. ${resultAction.payload || ''}`,
//             variant: "destructive",
//         });
//       }
//     }
//     // Reset form and hide it after submission (regardless of success for creating/updating)
//     setShowForm(false);
//     // currentFormData will be reset when `handleCreateNewClick` is called next time, or on new edit
//   };

//   const handleCancelForm = () => {
//     setShowForm(false);
//     setCurrentFormData({
//       id: '', name: '', email: '', role: 'User', status: 'Active', password: ''
//     });
//     setShowCreatePassword(false); // Reset password visibility on cancel
//   };

//   const handleDeleteUser = async (userId: string) => {
//     if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
//       const resultAction = await dispatch(deleteUser(userId));
//       if (deleteUser.fulfilled.match(resultAction)) {
//         toast({
//           title: "User Deleted",
//           description: "User has been successfully deleted.",
//           variant: "default",
//         });
//       } else {
//         toast({
//           title: "Deletion Failed",
//           description: `Could not delete user. ${resultAction.payload || ''}`,
//           variant: "destructive",
//         });
//       }
//     }
//   };

//   const handleCopyCredentials = () => {
//     if (generatedUserCredentials?.email && generatedUserCredentials?.password) {
//       navigator.clipboard.writeText(`Email: ${generatedUserCredentials.email}\nPassword: ${generatedUserCredentials.password}`)
//         .then(() => {
//           toast({
//             title: "Copied!",
//             description: "Email and password copied to clipboard.",
//           });
//         })
//         .catch((err) => {
//           console.error("Failed to copy: ", err);
//           toast({
//             title: "Copy Failed",
//             description: "Could not copy credentials. Please copy manually.",
//             variant: "destructive",
//           });
//         });
//     }
//   };


//   // --- Render ---
//   return (
//     <div className="space-y-6 p-6">
//       <div className="flex justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
//           <p className="text-gray-600">Manage system users and permissions</p>
//         </div>
//         <Button onClick={handleCreateNewClick}>
//           <Plus className="w-4 h-4 mr-2" />
//           Create User
//         </Button>
//       </div>

//       {/* Create/Edit User Form */}
//       {showForm && (
//         <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
//           <h2 className="text-lg font-semibold text-gray-900 mb-4">
//             {isEditing ? 'Edit User' : 'Create New User'}
//           </h2>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <div>
//               <Label htmlFor="name">Name</Label>
//               <Input
//                 id="name"
//                 value={currentFormData.name}
//                 onChange={handleFormChange}
//                 placeholder="Enter username"
//               />
//             </div>
//             <div>
//               <Label htmlFor="email">Email</Label>
//               <Input
//                 id="email"
//                 type="email"
//                 value={currentFormData.email}
//                 onChange={handleFormChange}
//                 placeholder="Enter email"
//               />
//             </div>
//             <div>
//               <Label htmlFor="role">Role</Label>
//               <select
//                 id="role"
//                 value={currentFormData.role}
//                 onChange={handleFormChange}
//                 className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//               >
//                 <option value="User">User</option>
//                 <option value="Manager">Manager</option>
//                 <option value="Administrator">Administrator</option>
//                 <option value="Godmode">Godmode</option>
//               </select>
//             </div>
//             {isEditing && ( // Show status dropdown only when editing
//               <div>
//                 <Label htmlFor="status">Status</Label>
//                 <select
//                   id="status"
//                   value={currentFormData.status}
//                   onChange={handleFormChange}
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                 >
//                   <option value="Active">Active</option>
//                   <option value="Deactivated">Deactivated</option>
//                   <option value="Godmode">Godmode</option>
//                 </select>
//               </div>
//             )}
//             {!isEditing && ( // Password field is ONLY shown when NOT editing (i.e., when creating)
//               <div className="flex flex-col">
//                 <Label htmlFor="password">Password</Label>
//                 <div className="relative flex items-center">
//                     <Input
//                         id="password"
//                         type={showCreatePassword ? 'text' : 'password'}
//                         value={currentFormData.password}
//                         onChange={handleFormChange}
//                         placeholder="Enter password"
//                         className="pr-10" // Add padding for the eye icon
//                     />
//                     <Button
//                         type="button"
//                         variant="ghost"
//                         size="sm"
//                         onClick={handleToggleCreatePasswordVisibility}
//                         className="absolute right-0 top-1/2 -translate-y-1/2 h-full px-3 py-1 flex items-center justify-center"
//                     >
//                         {showCreatePassword ? (
//                             <EyeOff className="w-4 h-4 text-gray-500" />
//                         ) : (
//                             <Eye className="w-4 h-4 text-gray-500" />
//                         )}
//                     </Button>
//                 </div>
//                 <Button type="button" onClick={handleGeneratePassword} variant="outline" size="sm" className="mt-2 w-fit">
//                     Generate Password
//                 </Button>
//               </div>
//             )}
//           </div>
//           <div className="mt-4 flex space-x-4">
//             <Button onClick={handleSubmitForm}>
//               {isEditing ? 'Save Changes' : 'Create User'}
//             </Button>
//             <Button variant="outline" onClick={handleCancelForm}>
//               Cancel
//             </Button>
//           </div>
//         </div>
//       )}

//       {/* Search */}
//       <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
//         <div className="relative">
//           <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//           <Input
//             placeholder="Search by username or email"
//             value={searchTerm}
//                 onChange={e => {
//             const value = e.target.value;
//             setSearchTerm(value);
//           }}
//             className="pl-10"
//           />
//         </div>
//       </div>

//       {/* Users Table */}
//       <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
//         <div className="overflow-x-auto">
//           <table className="w-full">
//             <thead className="bg-gray-50 border-b border-gray-200">
//               <tr>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Name
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Email
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Role
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Status
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Date Created
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Actions
//                 </th>
//               </tr>
//             </thead>
//          <tbody className="bg-white divide-y divide-gray-200">
//   {loading ? (
//     <tr>
//       <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
//         Loading users...
//       </td>
//     </tr>
//   ) : error ? (
//     <tr>
//       <td colSpan={6} className="px-6 py-4 text-center text-red-500">
//         Error: {error}
//       </td>
//     </tr>
//   ) : users.length === 0 ? (
//     <tr>
//       <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
//         No users found matching your criteria.
//       </td>
//     </tr>
//   ) : (
//     users.map((user) => {
//       const statusColor =
//         user.status === 'active'
//           ? 'bg-green-100 text-green-800'
//           : user.status === 'deactivated'
//           ? 'bg-red-100 text-red-800'
//           : user.status === 'godmode'
//           ? 'bg-blue-100 text-blue-800'
//           : 'bg-gray-100 text-gray-800';

//       return (
//         <tr key={user.id} className="hover:bg-gray-50">
//           <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
//             {user.name}
//           </td>
//           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//             {user.email}
//           </td>
//           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//             {user.role}
//           </td>
//           <td className="px-6 py-4 whitespace-nowrap">
//             <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusColor}`}>
//               {user.status}
//             </span>
//           </td>
//           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//             {new Date(user.createdAt).toLocaleString('en-US', {
//               dateStyle: 'medium',
//               timeStyle: 'short',
//             })}
//           </td>
//           <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
//             <Button variant="outline" size="sm" onClick={() => handleViewClick(user)}>
//               <Eye className="w-3 h-3 mr-1" />
//               View
//             </Button>
//             <Button variant="outline" size="sm" onClick={() => handleEditClick(user)}>
//               <Edit className="w-3 h-3 mr-1" />
//               Edit
//             </Button>
//             <Button
//               variant="outline"
//               size="sm"
//               onClick={() => handleDeleteUser(user.id)}
//               disabled={user.id === loggedId} // Replace with actual logged-in ID check if needed
//               className="text-red-600 border-red-300 hover:bg-red-50"
//             >
//               <Trash2 className="w-3 h-3 mr-1" />
//               Delete
//             </Button>
//           </td>
//         </tr>
//       );
//     })
//   )}
// </tbody>
//           </table>
//         </div>
//       </div>

//       {/* Password & Email Display Modal */}
//       <Dialog open={showPasswordModal} onOpenChange={setShowPasswordModal}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>User Created Successfully!</DialogTitle>
//             <DialogDescription>
//               Please copy these credentials and share them securely with the new user.
//             </DialogDescription>
//           </DialogHeader>
//           {generatedUserCredentials && (
//             <div className="space-y-3 p-4 bg-gray-50 rounded-md border border-gray-200">
//               <p className="font-semibold">Email: <span className="font-normal text-gray-700">{generatedUserCredentials.email}</span></p>
//               <p className="font-semibold">Password: <span className="font-normal text-gray-700">{generatedUserCredentials.password}</span></p>
//             </div>
//           )}
//           <DialogFooter>
//             <Button onClick={handleCopyCredentials}>Copy Credentials</Button>
//             <Button variant="outline" onClick={() => setShowPasswordModal(false)}>Close</Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>

//       {/* View User Details Modal */}
//       <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>User Details</DialogTitle>
//             <DialogDescription>
//               Full information for {viewingUser?.name}
//             </DialogDescription>
//           </DialogHeader>
//           {viewingUser && (
//             <div className="space-y-3 text-sm">
//               <p><strong>ID:</strong> {viewingUser.id}</p>
//               <p><strong>Name:</strong> {viewingUser.name}</p>
//               <p><strong>Email:</strong> {viewingUser.email}</p>
//               <p><strong>Role:</strong> {viewingUser.role}</p>
//               <p><strong>Status:</strong> {viewingUser.status}</p>
//               <p><strong>Created At:</strong>    {new Date(viewingUser.createdAt).toLocaleString('en-US', {
//                         dateStyle: 'medium',
//                         timeStyle: 'short',
//                       })}</p>
//             </div>
//           )}
//           <DialogFooter>
//             <Button onClick={() => setShowViewModal(false)}>Close</Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>

//     </div>
//   );
// };

// export default UserManagement;


import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { UserCog, Plus, Search, Eye, EyeOff, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RootState, AppDispatch } from '../store/store';
import { fetchUsers, createUser, deleteUser, updateUser } from '../store/slices/usersSlice';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { fetchAuthUser } from '@/store/slices/authSlice';
// Helper for generating random passwords
const generateRandomPassword = (length = 12) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
};

const UserManagement = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { users = [], loading, error} = useSelector((state: RootState) => state.users);
  const { toast } = useToast();
  const { user } = useSelector((state: RootState) => state.auth);

  // --- Search State ---
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

  // --- Form State ---
  const [showForm, setShowForm] = useState(false); // Controls visibility of the combined form
  const [isEditing, setIsEditing] = useState(false); // True if editing, false if creating
  const [currentFormData, setCurrentFormData] = useState({
    id: '', // Only for editing existing users
    name: '',
    email: '',
    role: 'User',
    status: 'Active', // Default status for new users, or pre-filled for edit
    password: '', // Only used for creating
  });
  const [showCreatePassword, setShowCreatePassword] = useState(false); // State for password visibility in create form

  // --- Modals State ---
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [generatedUserCredentials, setGeneratedUserCredentials] = useState<{ email: string; password?: string } | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewingUser, setViewingUser] = useState<typeof users[0] | null>(null);


  // --- Effects ---

  // Debounce effect for search term
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500); // Debounce for 500ms
    return () => clearTimeout(timeout);
  }, [searchTerm]);

   useEffect(() => {
      if (!user) {
        dispatch(fetchAuthUser()); // No ID needed for /users/me endpoint
      }
    }, [dispatch, user]);

  

    const loggedId = user.id;

  // Fetch users when debounced search term changes
  useEffect(() => {
    dispatch(fetchUsers({
      filters: { searchTerm: debouncedSearchTerm }
    }));
  }, [dispatch, debouncedSearchTerm]);

  // --- Handlers for Form Actions ---

  const handleCreateNewClick = () => {
    setIsEditing(false); // Set mode to create
    setCurrentFormData({ // Reset form for new user
      id: '',
      name: '',
      email: '',
      role: 'User',
      status: 'Active',
      password: '',
    });
    setShowCreatePassword(false); // Reset password visibility
    setShowForm(true); // Show the form
  };

  const handleGeneratePassword = () => {
    const newPassword = generateRandomPassword();
    setCurrentFormData((prev) => ({ ...prev, password: newPassword }));
    setShowCreatePassword(true); // Automatically show generated password
  };

  const handleToggleCreatePasswordVisibility = () => { // Toggle visibility
    setShowCreatePassword((prev) => !prev);
  };

  const handleEditClick = (user: typeof users[0]) => {
    setIsEditing(true); // Set mode to edit
    setCurrentFormData({ // Pre-fill form with user data, explicitly *omit* password
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      password: '', // Ensure password field is empty and not sent for edit
    });
    setShowForm(true); // Show the form
  };

  const handleViewClick = (user: typeof users[0]) => {
    setViewingUser(user);
    setShowViewModal(true);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    setCurrentFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmitForm = async () => {
    if (isEditing) {
      // Logic for updating user
      if (!currentFormData.id) {
        console.error("Attempted to update user without an ID.");
        return;
      }
      const userDataToUpdate: Partial<typeof currentFormData> = {
        name: currentFormData.name,
        email: currentFormData.email,
        role: currentFormData.role,
        status: currentFormData.status,
      };

      const resultAction = await dispatch(updateUser({ userId: currentFormData.id, userData: userDataToUpdate }));
      if (updateUser.fulfilled.match(resultAction)) {
        toast({
          title: "User Updated",
          description: `User ${currentFormData.name} has been updated.`,
          variant: "default",
        });
      } else {
        toast({
          title: "Update Failed",
          description: `Could not update user ${currentFormData.name}. ${resultAction.payload || ''}`,
          variant: "destructive",
        });
      }

    } else {
      // Logic for creating user
      if (!currentFormData.email || !currentFormData.password || !currentFormData.name) {
          toast({
              title: "Missing Fields",
              description: "Email, Username, and Password are required for new user creation.",
              variant: "destructive",
          });
          return;
      }
      const resultAction = await dispatch(createUser(currentFormData));
      if (createUser.fulfilled.match(resultAction)) {
        toast({
            title: "User Created",
            description: "New user created successfully!",
            variant: "default",
        });
        // Set credentials for modal display only if creation was successful
        setGeneratedUserCredentials({
            email: currentFormData.email,
            password: currentFormData.password,
        });
        setShowPasswordModal(true); // Show the password modal
      } else {
        toast({
            title: "Creation Failed",
            description: `Could not create user. ${resultAction.payload || ''}`,
            variant: "destructive",
        });
      }
    }
    // Reset form and hide it after submission (regardless of success for creating/updating)
    setShowForm(false);
    // currentFormData will be reset when `handleCreateNewClick` is called next time, or on new edit
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setCurrentFormData({
      id: '', name: '', email: '', role: 'User', status: 'Active', password: ''
    });
    setShowCreatePassword(false); // Reset password visibility on cancel
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      const resultAction = await dispatch(deleteUser(userId));
      if (deleteUser.fulfilled.match(resultAction)) {
        toast({
          title: "User Deleted",
          description: "User has been successfully deleted.",
          variant: "default",
        });
      } else {
        toast({
          title: "Deletion Failed",
          description: `Could not delete user. ${resultAction.payload || ''}`,
          variant: "destructive",
        });
      }
    }
  };

  const handleCopyCredentials = () => {
    if (generatedUserCredentials?.email && generatedUserCredentials?.password) {
      navigator.clipboard.writeText(`Email: ${generatedUserCredentials.email}\nPassword: ${generatedUserCredentials.password}`)
        .then(() => {
          toast({
            title: "Copied!",
            description: "Email and password copied to clipboard.",
          });
        })
        .catch((err) => {
          console.error("Failed to copy: ", err);
          toast({
            title: "Copy Failed",
            description: "Could not copy credentials. Please copy manually.",
            variant: "destructive",
          });
        });
    }
  };


  // --- Render ---
  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600">Manage system users and permissions</p>
        </div>
        <Button onClick={handleCreateNewClick}>
          <Plus className="w-4 h-4 mr-2" />
          Create User
        </Button>
      </div>

      {/* Create/Edit User Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {isEditing ? 'Edit User' : 'Create New User'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={currentFormData.name}
                onChange={handleFormChange}
                placeholder="Enter username"
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={currentFormData.email}
                onChange={handleFormChange}
                placeholder="Enter email"
              />
            </div>
            <div>
              <Label htmlFor="role">Role</Label>
              <select
                id="role"
                value={currentFormData.role}
                onChange={handleFormChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="User">User</option>
                <option value="Manager">Manager</option>
                <option value="Administrator">Administrator</option>
                <option value="Godmode">Godmode</option>
              </select>
            </div>
            {isEditing && ( // Show status dropdown only when editing
              <div>
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  value={currentFormData.status}
                  onChange={handleFormChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="Active">Active</option>
                  <option value="Deactivated">Deactivated</option>
                  <option value="Godmode">Godmode</option>
                </select>
              </div>
            )}
            {!isEditing && ( // Password field is ONLY shown when NOT editing (i.e., when creating)
              <div className="flex flex-col">
                <Label htmlFor="password">Password</Label>
                <div className="relative flex items-center">
                    <Input
                        id="password"
                        type={showCreatePassword ? 'text' : 'password'}
                        value={currentFormData.password}
                        onChange={handleFormChange}
                        placeholder="Enter password"
                        className="pr-10" // Add padding for the eye icon
                    />
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleToggleCreatePasswordVisibility}
                        className="absolute right-0 top-1/2 -translate-y-1/2 h-full px-3 py-1 flex items-center justify-center"
                    >
                        {showCreatePassword ? (
                            <EyeOff className="w-4 h-4 text-gray-500" />
                        ) : (
                            <Eye className="w-4 h-4 text-gray-500" />
                        )}
                    </Button>
                </div>
                <Button type="button" onClick={handleGeneratePassword} variant="outline" size="sm" className="mt-2 w-fit">
                    Generate Password
                </Button>
              </div>
            )}
          </div>
          <div className="mt-4 flex space-x-4">
            <Button onClick={handleSubmitForm}>
              {isEditing ? 'Save Changes' : 'Create User'}
            </Button>
            <Button variant="outline" onClick={handleCancelForm}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search by username or email"
            value={searchTerm}
                onChange={e => {
            const value = e.target.value;
            setSearchTerm(value);
          }}
            className="pl-10"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date Created
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
         <tbody className="bg-white divide-y divide-gray-200">
  {loading ? (
    <tr>
      <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
        Loading users...
      </td>
    </tr>
  ) : error ? (
    <tr>
      <td colSpan={6} className="px-6 py-4 text-center text-red-500">
        Error: {error}
      </td>
    </tr>
  ) : users.length === 0 ? (
    <tr>
      <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
        No users found matching your criteria.
      </td>
    </tr>
  ) : (
    users.map((user) => {
      const statusColor =
        user.status === 'active'
          ? 'bg-green-100 text-green-800'
          : user.status === 'deactivated'
          ? 'bg-red-100 text-red-800'
          : user.status === 'godmode'
          ? 'bg-blue-100 text-blue-800'
          : 'bg-gray-100 text-gray-800';

      return (
        <tr key={user.id} className="hover:bg-gray-50">
          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
            {user.name}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
            {user.email}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
            {user.role}
          </td>
          <td className="px-6 py-4 whitespace-nowrap">
            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusColor}`}>
              {user.status}
            </span>
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
            {new Date(user.createdAt).toLocaleString('en-US', {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
            <Button variant="outline" size="sm" onClick={() => handleViewClick(user)}>
              <Eye className="w-3 h-3 mr-1" />
              View
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleEditClick(user)}>
              <Edit className="w-3 h-3 mr-1" />
              Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDeleteUser(user.id)}
              disabled={user.id === loggedId} // Replace with actual logged-in ID check if needed
              className="text-red-600 border-red-300 hover:bg-red-50"
            >
              <Trash2 className="w-3 h-3 mr-1" />
              Delete
            </Button>
          </td>
        </tr>
      );
    })
  )}
</tbody>
          </table>
        </div>
      </div>

      {/* Password & Email Display Modal */}
      <Dialog open={showPasswordModal} onOpenChange={setShowPasswordModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>User Created Successfully!</DialogTitle>
            <DialogDescription>
              Please copy these credentials and share them securely with the new user.
            </DialogDescription>
          </DialogHeader>
          {generatedUserCredentials && (
            <div className="space-y-3 p-4 bg-gray-50 rounded-md border border-gray-200">
              <p className="font-semibold">Email: <span className="font-normal text-gray-700">{generatedUserCredentials.email}</span></p>
              <p className="font-semibold">Password: <span className="font-normal text-gray-700">{generatedUserCredentials.password}</span></p>
            </div>
          )}
          <DialogFooter>
            <Button onClick={handleCopyCredentials}>Copy Credentials</Button>
            <Button variant="outline" onClick={() => setShowPasswordModal(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View User Details Modal */}
      <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
            <DialogDescription>
              Full information for {viewingUser?.name}
            </DialogDescription>
          </DialogHeader>
          {viewingUser && (
            <div className="space-y-3 text-sm">
              <p><strong>ID:</strong> {viewingUser.id}</p>
              <p><strong>Name:</strong> {viewingUser.name}</p>
              <p><strong>Email:</strong> {viewingUser.email}</p>
              <p><strong>Role:</strong> {viewingUser.role}</p>
              <p><strong>Status:</strong> {viewingUser.status}</p>
              <p><strong>Created At:</strong>    {new Date(viewingUser.createdAt).toLocaleString('en-US', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}</p>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setShowViewModal(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
};

export default UserManagement;