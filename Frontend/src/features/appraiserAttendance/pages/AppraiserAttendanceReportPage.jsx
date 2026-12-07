import React, { useEffect, useState } from 'react';
import { Alert, Box } from '@mui/material';

import PageHeader from '../../../components/common/PageHeader';
import { useAuth } from '../../../context/AuthContext';
import { useNotification } from '../../../context/NotificationContext';
import { handleApiError } from '../../../shared/api/axiosInstance';
import AttendanceReportFilters from '../components/AttendanceReportFilters';
import AttendanceReportGrid from '../components/AttendanceReportGrid';
import {
  getAppraiserAttendanceReport,
  getFinancialYears,
} from '../services/appraiserAttendanceService';

export default function AppraiserAttendanceReportPage() {
  const { user } = useAuth();
  const { showError } = useNotification();

  const [financialYears, setFinancialYears] = useState([]);
  const [loadingFY, setLoadingFY] = useState(true);

  const [financialYear, setFinancialYear] = useState('');
  const [month, setMonth] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [apiError, setApiError] = useState('');

  const branchLabel = user?.branchName
    ? `${user.branchName} (${user.branchId || '-'})`
    : `Branch ${user?.branchId || '-'}`;

  useEffect(() => {
    let active = true;
    const loadFYs = async () => {
      try {
        setLoadingFY(true);
        const data = await getFinancialYears();
        if (active) {
          setFinancialYears(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          showError(handleApiError(err));
        }
      } finally {
        if (active) {
          setLoadingFY(false);
        }
      }
    };
    loadFYs();
    return () => {
      active = false;
    };
  }, [showError]);

  const handleSearch = async () => {
    const errors = {};
    if (!financialYear) {
      errors.financialYear = 'Financial Year is required';
    }
    if (!month) {
      errors.month = 'Month is required';
    }
    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      setSearching(true);
      setApiError('');
      const data = await getAppraiserAttendanceReport({
        financial_year: financialYear,
        month: Number(month),
      });
      setReportData(data);
      setHasSearched(true);
    } catch (err) {
      // Preserve selected filters on API error
      const msg = handleApiError(err);
      setApiError(msg);
      showError(msg);
    } finally {
      setSearching(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Appraiser Attendance Report"
        subtitle={`Monthly attendance MIS for ${branchLabel}`}
      />

      <AttendanceReportFilters
        financialYears={financialYears}
        loadingFY={loadingFY}
        financialYear={financialYear}
        month={month}
        onFinancialYearChange={(val) => {
          setFinancialYear(val);
          setValidationErrors((prev) => ({ ...prev, financialYear: '' }));
        }}
        onMonthChange={(val) => {
          setMonth(val);
          setValidationErrors((prev) => ({ ...prev, month: '' }));
        }}
        onSearch={handleSearch}
        searching={searching}
        validationErrors={validationErrors}
      />

      {apiError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {apiError}
        </Alert>
      )}

      {(hasSearched || searching) && (
        <AttendanceReportGrid reportData={reportData} loading={searching} />
      )}
    </Box>
  );
}
