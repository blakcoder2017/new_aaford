// // src/components/AppInitializer.tsx
// import React, { useEffect } from 'react';
// import { useDispatch } from 'react-redux';
// // Update the import path below if your store file is located elsewhere, e.g. './store' or './store/index'
// import { AppDispatch } from './store/store'; // Adjust path as needed
// import {
//   fetchRegions,
//   fetchCommunities,
//   fetchDistricts,
//   fetchOperationalAreas,
//   fetchModule, // Assuming you also want to fetch modules once
// } from './store/slices/locationSlice'; // Adjust path as needed

// interface AppInitializerProps {
//   children: React.ReactNode;
// }

// const AppInitializer: React.FC<AppInitializerProps> = ({ children }) => {
//   const dispatch: AppDispatch = useDispatch();

//   useEffect(() => {
//     // Dispatch all global/static data fetches once on app load
//     dispatch(fetchRegions());
//     dispatch(fetchDistricts());
//     dispatch(fetchCommunities());
//     dispatch(fetchOperationalAreas());
//     dispatch(fetchModule()); // Don't forget to fetch modules too if needed globally
//     // You could potentially add other "global" fetches here too
//   }, [dispatch]); // Dependency on dispatch ensures it only runs once

//   return <>{children}</>;
// };

// export default AppInitializer;

import React, { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from './store/store';
import {
  fetchRegions,
  fetchCommunities,
  fetchDistricts,
  fetchOperationalAreas,
  fetchModule,
} from './store/slices/locationSlice';

interface AppInitializerProps {
  children: React.ReactNode;
}

const AppInitializer: React.FC<AppInitializerProps> = ({ children }) => {
  const dispatch: AppDispatch = useDispatch();
  const initialized = useRef(false); // 🛑 Prevent re-fetching

  useEffect(() => {
    console.log("AppInitializer triggered");
    if (!initialized.current) {
      dispatch(fetchRegions());
      dispatch(fetchDistricts());
      dispatch(fetchCommunities());
      dispatch(fetchOperationalAreas());
      dispatch(fetchModule());
      initialized.current = true;
    }
  }, [dispatch]);

  return <>{children}</>;
};

export default AppInitializer;
