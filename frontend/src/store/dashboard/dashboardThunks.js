// src/redux/dashboard/dashboardThunks.js

import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  getTotalBeneficiaries,
  getTotalHouseholds,
  getTotalCommunityInstitutions,
  getTotalUniqueBeneficiariesTrained,
  getParticipationBySex,
  getParticipationByAgeGroup,
} from '@/services/dashboardService';

export const fetchTotalBeneficiaries = createAsyncThunk(
  'dashboard/fetchTotalBeneficiaries',
  async (_, { rejectWithValue }) => {
    try {
      return await getTotalBeneficiaries();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchTotalHouseholds = createAsyncThunk(
  'dashboard/fetchTotalHouseholds',
  async (_, { rejectWithValue }) => {
    try {
      return await getTotalHouseholds();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchTotalCommunityInstitutions = createAsyncThunk(
  'dashboard/fetchTotalCommunityInstitutions',
  async (_, { rejectWithValue }) => {
    try {
      return await getTotalCommunityInstitutions();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchTotalUniqueBeneficiariesTrained = createAsyncThunk(
  'dashboard/fetchTotalUniqueBeneficiariesTrained',
  async (_, { rejectWithValue }) => {
    try {
      return await getTotalUniqueBeneficiariesTrained();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchParticipationBySex = createAsyncThunk(
  'dashboard/fetchParticipationBySex',
  async (_, { rejectWithValue }) => {
    try {
      return await getParticipationBySex();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchParticipationByAgeGroup = createAsyncThunk(
  'dashboard/fetchParticipationByAgeGroup',
  async (_, { rejectWithValue }) => {
    try {
      return await getParticipationByAgeGroup();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);
