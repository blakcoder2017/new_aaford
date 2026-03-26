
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


const ChangePassword = () => {
const dispatch = useDispatch<AppDispatch>;
const { user, loading, error } = useSelector((state: RootState) => state.auth);
const { toast } = useToast();

    return(

    )
}

export default ChangePassword;