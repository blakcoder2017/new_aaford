// src/hooks/useBeneficiaries.ts

import { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store/store';
import { fetchBeneficiaries, generateQRCodes } from '@/store/slices/beneficiariesSlice';
import { fetchCommunities, fetchDistricts, fetchRegions } from '@/store/slices/locationSlice';
import { api } from '@/services/api';
import { Beneficiary } from '@/store/slices/beneficiariesSlice';

// A simple debounce hook
const useDebounce = <T>(value: T, delay: number): T => {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedValue(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue;
};

export const useBeneficiaries = () => {
    const dispatch: AppDispatch = useDispatch();

    // Selectors
    const {
        filteredBeneficiaries,
        status,
        error,
        totalCount,
        totalPages,
    } = useSelector((state: RootState) => state.beneficiaries);
    const { regions, districts, communities } = useSelector((state: RootState) => state.locations);
    const user = useMemo(() => {
        const userString = localStorage.getItem('user');
        return JSON.parse(userString && userString !== "undefined" ? userString : '{}');
    }, []);

    // Local State Management
    const [isExporting, setIsExporting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({ sex: '', region: '', district: '', community: '', agric: '', nutrition: '' });
    const [currentPage, setCurrentPage] = useState(1);
    
    const debouncedSearch = useDebounce(searchTerm, 500);
    const itemsPerPage = 20;

    // Derived State
    const mode = useMemo(() => {
        const hasFilters = Object.values(filters).some(f => f !== '');
        const hasSearch = debouncedSearch.trim() !== '';
        return hasFilters || hasSearch ? 'all' : 'paginated';
    }, [filters, debouncedSearch]);
    
    // Data Fetching Effect
    useEffect(() => {
        dispatch(fetchBeneficiaries({
            filters: { ...filters, searchTerm: debouncedSearch, page: currentPage, limit: itemsPerPage },
            mode,
        }));
    }, [dispatch, filters, debouncedSearch, currentPage, mode]);

    // Initial load for filter options
    useEffect(() => {
        if (!regions.length) dispatch(fetchRegions());
        if (!districts.length) dispatch(fetchDistricts());
        if (!communities.length) dispatch(fetchCommunities());
    }, [dispatch, regions.length, districts.length, communities.length]);

    // Handlers
    const handleFilterChange = (key: string, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        setCurrentPage(1); // Reset to first page on filter change
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
        setCurrentPage(1);
    };

    const handleGenerateQRCodes = () => dispatch(generateQRCodes());

    const fetchAllFilteredData = async (): Promise<Beneficiary[]> => {
        const allFilters = { ...filters, searchTerm: debouncedSearch, mode: 'all' };
        const nonEmptyFilters = Object.fromEntries(Object.entries(allFilters).filter(([, v]) => v !== ''));
        const params = new URLSearchParams(nonEmptyFilters).toString();
        const response = await api.get(`/beneficiaries?${params}`);
        return response.data.data.beneficiaries || [];
    };

    return {
        // State and Data
        beneficiaries: filteredBeneficiaries,
        status,
        error,
        totalCount,
        totalPages,
        isExporting,
        user,
        itemsPerPage,

        // Filter Options
        locations: { regions, districts, communities },
        
        // State Setters and Handlers
        filters,
        searchTerm,
        currentPage,
        setCurrentPage,
        handleFilterChange,
        handleSearchChange,
        handleGenerateQRCodes,
        fetchAllFilteredData, // Expose for use in component export handlers
        setIsExporting, // Expose to control loading state from component
    };
};