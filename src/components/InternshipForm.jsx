import { useState, useEffect, useRef, useMemo } from 'react';
import { motion as Motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  User,
  Phone,
  Mail,
  Building2,
  GraduationCap,
  BookOpen,
  Briefcase,
  Calendar,
  Clock,
  Send,
  AlertCircle,
  Loader2,
  RotateCcw,
  ArrowLeft,
  MessageCircle,
  ShieldCheck
} from 'lucide-react';
import SearchableSelect from './SearchableSelect';
import {
  INTERNSHIP_DOMAINS,
  DEGREE_OPTIONS,
  DEPARTMENT_OPTIONS,
  DURATION_OPTIONS,
  CUSTOM_DURATION_UNITS
} from '../data/internships';
import { FALLBACK_COLLEGES, OTHER_COLLEGE_OPTION } from '../data/colleges';
import {
  VALIDATION_FIELD_ORDER,
  validateInternshipField,
  validateInternshipForm,
  sanitizePhoneInput,
  sanitizePositiveIntegerInput
} from '../utils/internshipValidation';
import {
  fetchActiveColleges,
  fetchActiveInternshipDates,
  buildInternshipApplicationPayload,
  submitInternshipApplication
} from '../services/internshipApi';

const VERIFIED_CONTACT_PHONES = [
  { display: '+91 93619 92041', tel: 'tel:+919361992041', wa: 'https://wa.me/919361992041' },
  { display: '+91 80569 63761', tel: 'tel:+918056963761', wa: 'https://wa.me/918056963761' }
];

const INITIAL_FORM_STATE = {
  fullName: '',
  phoneNumber: '',
  email: '',
  collegeName: '',
  customCollegeName: '',
  degree: '',
  customDegree: '',
  department: '',
  customDepartment: '',
  internshipDomain: '',
  startingDate: '',
  duration: '',
  customDurationValue: '',
  customDurationUnit: 'Days',
  privacyConsent: false
};

const InternshipForm = ({ preselectedDomain = '', selectionTick = 0, onReturnToInternships }) => {
  const prefersReducedMotion = useReducedMotion();
  const [formData, setFormData] = useState(() => ({
    ...INITIAL_FORM_STATE,
    internshipDomain: preselectedDomain || ''
  }));
  const [fieldErrors, setFieldErrors] = useState({});
  const [showSummaryError, setShowSummaryError] = useState(false);

  const [colleges, setColleges] = useState(FALLBACK_COLLEGES);
  const [isLoadingColleges, setIsLoadingColleges] = useState(false);

  const [availableDates, setAvailableDates] = useState([]);
  const [datesStatus, setDatesStatus] = useState('loading'); // 'loading' | 'loaded' | 'empty' | 'error' | 'unconfigured'
  const [datesErrorMessage, setDatesErrorMessage] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingLockRef = useRef(false);
  const [submissionStatus, setSubmissionStatus] = useState('idle'); // 'idle' | 'success' | 'error'
  const [submissionErrorMessage, setSubmissionErrorMessage] = useState('');
  const [referenceId, setReferenceId] = useState('');

  const fieldRefs = {
    fullName: useRef(null),
    phoneNumber: useRef(null),
    email: useRef(null),
    collegeName: useRef(null),
    customCollegeName: useRef(null),
    degree: useRef(null),
    customDegree: useRef(null),
    department: useRef(null),
    customDepartment: useRef(null),
    internshipDomain: useRef(null),
    startingDate: useRef(null),
    duration: useRef(null),
    customDurationValue: useRef(null),
    privacyConsent: useRef(null)
  };

  // Load active colleges and active internship starting dates from Apps Script
  const loadInternshipDates = () => {
    setDatesStatus('loading');
    setDatesErrorMessage('');
    return fetchActiveInternshipDates().then((result) => {
      setAvailableDates(result.dates || []);
      setDatesStatus(result.status);
      setDatesErrorMessage(result.errorMessage || '');
      return result;
    });
  };

  useEffect(() => {
    let active = true;
    setIsLoadingColleges(true);
    fetchActiveColleges()
      .then((result) => {
        if (active && Array.isArray(result?.colleges) && result.colleges.length > 0) {
          setColleges(result.colleges);
        }
      })
      .finally(() => {
        if (active) setIsLoadingColleges(false);
      });

    fetchActiveInternshipDates().then((result) => {
      if (!active) return;
      setAvailableDates(result.dates || []);
      setDatesStatus(result.status);
      setDatesErrorMessage(result.errorMessage || '');
    });

    return () => {
      active = false;
    };
  }, []);

  const [lastSyncedTick, setLastSyncedTick] = useState(selectionTick);
  if (selectionTick !== lastSyncedTick) {
    setLastSyncedTick(selectionTick);
    if (preselectedDomain) {
      setSubmissionStatus('idle');
      setSubmissionErrorMessage('');
      setFormData((prev) => ({
        ...prev,
        internshipDomain: preselectedDomain
      }));
      setFieldErrors((prev) => {
        if (!prev.internshipDomain) return prev;
        const next = { ...prev };
        delete next.internshipDomain;
        return next;
      });
    }
  }

  const collegeOptions = useMemo(
    () =>
      colleges.map((item) => ({
        value: item.collegeName,
        label: item.collegeName,
        subtitle: [item.location, item.district].filter(Boolean).join(' • '),
        keywords: `${item.district || ''} ${item.location || ''}`,
        record: item
      })),
    [colleges]
  );

  const degreeOptions = useMemo(
    () =>
      DEGREE_OPTIONS.filter((deg) => deg !== 'Other').map((deg) => ({
        value: deg,
        label: deg
      })),
    []
  );

  const startingDateOptions = useMemo(
    () =>
      availableDates.map((item) => ({
        value: item.date,
        label: item.label,
        record: item
      })),
    [availableDates]
  );

  const durationOptions = useMemo(
    () =>
      DURATION_OPTIONS.map((opt) => ({
        value: opt,
        label: opt
      })),
    []
  );

  const departmentOptions = useMemo(
    () =>
      DEPARTMENT_OPTIONS.filter((dept) => dept !== 'Other').map((dept) => ({
        value: dept,
        label: dept
      })),
    []
  );

  const domainOptions = useMemo(
    () =>
      INTERNSHIP_DOMAINS.map((domain) => ({
        value: domain.title,
        label: domain.title,
        subtitle: domain.category
      })),
    []
  );

  const updateField = (fieldName, nextValue, extraPatch = {}) => {
    const updatedState = {
      ...formData,
      [fieldName]: nextValue,
      ...extraPatch
    };
    setFormData(updatedState);

    setFieldErrors((prev) => {
      const next = { ...prev };
      // Clear error when field becomes valid; preserve only if still invalid and already displayed
      const msg = validateInternshipField(fieldName, updatedState);
      if (!msg) {
        delete next[fieldName];
      } else if (prev[fieldName]) {
        next[fieldName] = msg;
      }

      // Clear dependent conditional field errors when parent switches away
      Object.keys(extraPatch).forEach((extraKey) => {
        const extraMsg = validateInternshipField(extraKey, updatedState);
        if (!extraMsg) delete next[extraKey];
      });

      if (Object.keys(next).length === 0) {
        setShowSummaryError(false);
      }
      return next;
    });

    if (submissionStatus === 'error') {
      setSubmissionStatus('idle');
      setSubmissionErrorMessage('');
    }
  };

  const handleFieldBlur = (fieldName) => {
    const msg = validateInternshipField(fieldName, formData);
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (msg) {
        next[fieldName] = msg;
      } else {
        delete next[fieldName];
      }
      return next;
    });
  };

  const handleDurationChange = (nextDuration) => {
    if (nextDuration !== 'Custom') {
      updateField('duration', nextDuration, {
        customDurationValue: '',
        customDurationUnit: 'Days'
      });
    } else {
      updateField('duration', nextDuration);
    }
  };

  const focusFirstInvalidField = (errors) => {
    const firstInvalid = VALIDATION_FIELD_ORDER.find((field) => errors[field]);
    if (!firstInvalid) return;
    const targetRef = fieldRefs[firstInvalid]?.current;
    if (targetRef) {
      targetRef.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
      targetRef.focus({ preventScroll: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingLockRef.current || isSubmitting) return;

    const errors = validateInternshipForm(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setShowSummaryError(Object.keys(errors).length > 1);
      focusFirstInvalidField(errors);
      return;
    }

    setShowSummaryError(false);
    setSubmissionErrorMessage('');
    submittingLockRef.current = true;
    setIsSubmitting(true);

    try {
      const selectedCollegeOption = collegeOptions.find(
        (opt) => opt.value === formData.collegeName
      );
      const selectedDateOption = startingDateOptions.find(
        (opt) => opt.value === formData.startingDate
      );
      const payload = buildInternshipApplicationPayload(
        formData,
        selectedCollegeOption?.record || null,
        selectedDateOption?.record || null
      );

      const result = await submitInternshipApplication(payload);

      if (result.ok) {
        setReferenceId(result.referenceId || '');
        setSubmissionStatus('success');
        setFormData(INITIAL_FORM_STATE);
        setFieldErrors({});
      } else {
        setSubmissionStatus('error');
        setSubmissionErrorMessage(
          result.message ||
            'Unable to submit your application right now. Please try again shortly.'
        );
      }
    } catch {
      setSubmissionStatus('error');
      setSubmissionErrorMessage(
        'An unexpected error occurred while submitting your application. Please try again.'
      );
    } finally {
      submittingLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleResetAfterSuccess = () => {
    setSubmissionStatus('idle');
    setSubmissionErrorMessage('');
    setReferenceId('');
    setFormData(INITIAL_FORM_STATE);
    setFieldErrors({});
    if (typeof onReturnToInternships === 'function') {
      onReturnToInternships();
    }
  };

  const getInputClasses = (fieldName, extra = '') => {
    const hasErr = Boolean(fieldErrors[fieldName]);
    return `w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm border rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 ${
      hasErr
        ? 'border-red-500 focus:ring-red-500/40 bg-red-50/30'
        : 'border-gray-300 bg-white focus:ring-tech-blue focus:border-transparent hover:border-gray-400'
    } ${extra}`;
  };

  if (submissionStatus === 'success') {
    return (
      <Motion.div
        data-testid="internship-success-card"
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        role="status"
        aria-live="polite"
        className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 sm:p-10 text-center max-w-2xl mx-auto"
      >
        <Motion.div
          initial={prefersReducedMotion ? false : { scale: 0.65, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="w-20 h-20 mx-auto mb-5 rounded-full bg-green-50 ring-8 ring-green-100/80 shadow-lg shadow-green-500/15 flex items-center justify-center"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-10 h-10 text-green-600"
            aria-hidden="true"
          >
            <Motion.path
              d="M5 13l4 4L19 7"
              stroke="currentColor"
              strokeWidth="2.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.15, ease: 'easeOut' }}
            />
          </svg>
        </Motion.div>

        <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
          Application Submitted Successfully!
        </h3>

        <p className="text-sm sm:text-base text-gray-600 leading-relaxed max-w-xl mx-auto mb-5">
          Thank you for your interest in Akvora&apos;s internship program. We have received your
          application. Our team will review your information and contact you through your
          registered email or phone number.
        </p>

        {referenceId && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 border border-blue-200 text-sm text-gray-800 mb-6">
            <span className="text-gray-600">Application Reference ID:</span>
            <span className="font-mono font-bold text-tech-blue" data-testid="application-reference-id">
              {referenceId}
            </span>
          </div>
        )}

        <div className="pt-2">
          <button
            type="button"
            onClick={handleResetAfterSuccess}
            className="bg-gradient-to-r from-tech-blue to-tech-purple text-white px-7 py-3 rounded-full text-sm sm:text-base font-semibold hover:shadow-lg transition-all duration-200 inline-flex items-center gap-2 cursor-pointer neon-glow"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Internship Programs</span>
          </button>
        </div>
      </Motion.div>
    );
  }

  return (
    <div
      id="internship-application-form"
      className="scroll-mt-[calc(var(--header-height)+1rem)] bg-white rounded-2xl shadow-xl border border-gray-100 p-5 sm:p-8 lg:p-10"
    >
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 pb-6 mb-6 border-b border-gray-100">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-tech-blue mb-1.5">
            <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Student Application</span>
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-gray-900">
            Apply for an Akvora Internship
          </h3>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Complete the form below to submit your internship application. Our team will review your
            profile and get in touch with next steps.
          </p>
        </div>

        {formData.internshipDomain && (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50/80 border border-blue-100 text-xs sm:text-sm text-tech-blue font-medium self-start md:self-auto">
            <span className="text-gray-500 font-normal">Selected Domain:</span>
            <span className="font-semibold">{formData.internshipDomain}</span>
          </div>
        )}
      </div>

      {showSummaryError && Object.keys(fieldErrors).length > 1 && (
        <div
          role="alert"
          aria-live="polite"
          className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs sm:text-sm text-red-700"
        >
          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
          <span>
            Please complete the highlighted required fields before submitting your application.
          </span>
        </div>
      )}

      {submissionStatus === 'error' && submissionErrorMessage && (
        <div
          role="alert"
          aria-live="assertive"
          data-testid="internship-submission-error"
          className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl space-y-3"
        >
          <div className="flex items-start gap-2.5 text-sm text-red-800">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Application Submission Failed</p>
              <p className="text-xs sm:text-sm text-red-700 mt-0.5">{submissionErrorMessage}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-red-600 text-white text-xs sm:text-sm font-semibold hover:bg-red-700 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Try Again</span>
            </button>

            {VERIFIED_CONTACT_PHONES.map((phoneItem) => (
              <a
                key={phoneItem.display}
                href={phoneItem.wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white border border-red-200 text-xs font-medium text-gray-800 hover:border-tech-green hover:text-tech-green transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-tech-green" />
                <span>WhatsApp {phoneItem.display}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Row 1: Full Name, Phone Number, Email */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Field 1: Full Name */}
          <div>
            <label
              htmlFor="internship-fullName"
              className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5"
            >
              Full Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User
                className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={fieldRefs.fullName}
                id="internship-fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                value={formData.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                onBlur={() => handleFieldBlur('fullName')}
                aria-invalid={Boolean(fieldErrors.fullName)}
                placeholder="Enter your full name"
                className={getInputClasses('fullName', 'pl-10')}
              />
            </div>
            {fieldErrors.fullName && (
              <p role="alert" className="text-red-600 text-xs mt-1">
                {fieldErrors.fullName}
              </p>
            )}
          </div>

          {/* Field 2: Phone Number */}
          <div>
            <label
              htmlFor="internship-phoneNumber"
              className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5"
            >
              Phone Number <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Phone
                className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={fieldRefs.phoneNumber}
                id="internship-phoneNumber"
                name="phoneNumber"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={16}
                value={formData.phoneNumber}
                onChange={(e) => updateField('phoneNumber', sanitizePhoneInput(e.target.value))}
                onBlur={() => handleFieldBlur('phoneNumber')}
                aria-invalid={Boolean(fieldErrors.phoneNumber)}
                placeholder="Enter your mobile number"
                className={getInputClasses('phoneNumber', 'pl-10')}
              />
            </div>
            {fieldErrors.phoneNumber ? (
              <p role="alert" className="text-red-600 text-xs mt-1">
                {fieldErrors.phoneNumber}
              </p>
            ) : (
              <p className="text-[11px] text-gray-500 mt-1">
                Valid 10-digit Indian mobile number (e.g., 9876543210)
              </p>
            )}
          </div>

          {/* Field 3: Email Address */}
          <div>
            <label
              htmlFor="internship-email"
              className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5"
            >
              Email Address <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={fieldRefs.email}
                id="internship-email"
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={(e) => updateField('email', e.target.value)}
                onBlur={() => handleFieldBlur('email')}
                aria-invalid={Boolean(fieldErrors.email)}
                placeholder="Enter your email address"
                className={getInputClasses('email', 'pl-10')}
              />
            </div>
            {fieldErrors.email && (
              <p role="alert" className="text-red-600 text-xs mt-1">
                {fieldErrors.email}
              </p>
            )}
          </div>
        </div>

        {/* Row 2: College Name (Searchable Dropdown) + Conditional Manual Input */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={formData.collegeName === OTHER_COLLEGE_OPTION ? '' : 'md:col-span-2'}>
            <label
              htmlFor="internship-collegeName"
              className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5"
            >
              College Name <span className="text-red-500">*</span>
            </label>
            <SearchableSelect
              id="internship-collegeName"
              name="collegeName"
              value={formData.collegeName}
              onChange={(selectedVal) => {
                if (selectedVal !== OTHER_COLLEGE_OPTION) {
                  updateField('collegeName', selectedVal, { customCollegeName: '' });
                } else {
                  updateField('collegeName', selectedVal);
                }
              }}
              options={collegeOptions}
              pinnedOption={{
                value: OTHER_COLLEGE_OPTION,
                label: OTHER_COLLEGE_OPTION,
                subtitle: 'Select this if your institution is not listed above'
              }}
              placeholder="Search your college name"
              searchPlaceholder="Type college name, city, or district..."
              emptyMessage="No matching college found. Select 'Other / College Not Listed' below to enter your college name manually."
              hasError={Boolean(fieldErrors.collegeName)}
              buttonRef={fieldRefs.collegeName}
              icon={Building2}
              isLoading={isLoadingColleges}
              loadingLabel="Refreshing college directory..."
            />
            {fieldErrors.collegeName && (
              <p role="alert" className="text-red-600 text-xs mt-1">
                {fieldErrors.collegeName}
              </p>
            )}
          </div>

          <AnimatePresence>
            {formData.collegeName === OTHER_COLLEGE_OPTION && (
              <Motion.div
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <label
                  htmlFor="internship-customCollegeName"
                  className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5"
                >
                  Enter Your College Name <span className="text-red-500">*</span>
                </label>
                <input
                  ref={fieldRefs.customCollegeName}
                  id="internship-customCollegeName"
                  name="customCollegeName"
                  type="text"
                  value={formData.customCollegeName}
                  onChange={(e) => updateField('customCollegeName', e.target.value)}
                  onBlur={() => handleFieldBlur('customCollegeName')}
                  aria-invalid={Boolean(fieldErrors.customCollegeName)}
                  placeholder="Enter your college name"
                  className={getInputClasses('customCollegeName')}
                />
                {fieldErrors.customCollegeName && (
                  <p role="alert" className="text-red-600 text-xs mt-1">
                    {fieldErrors.customCollegeName}
                  </p>
                )}
              </Motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Row 3: Degree & Department */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Field 5: Degree */}
          <div className="space-y-3">
            <div>
              <label
                htmlFor="internship-degree"
                className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5"
              >
                Degree <span className="text-red-500">*</span>
              </label>
              <SearchableSelect
                id="internship-degree"
                name="degree"
                value={formData.degree}
                onChange={(nextDegree) => {
                  if (nextDegree !== 'Other') {
                    updateField('degree', nextDegree, { customDegree: '' });
                  } else {
                    updateField('degree', nextDegree);
                  }
                }}
                options={degreeOptions}
                pinnedOption={{
                  value: 'Other',
                  label: 'Other',
                  subtitle: 'Enter your degree manually'
                }}
                searchable={false}
                clearable={false}
                placeholder="Select your degree"
                hasError={Boolean(fieldErrors.degree)}
                buttonRef={fieldRefs.degree}
                icon={GraduationCap}
              />
              {fieldErrors.degree && (
                <p role="alert" className="text-red-600 text-xs mt-1">
                  {fieldErrors.degree}
                </p>
              )}
            </div>

            {formData.degree === 'Other' && (
              <div>
                <label
                  htmlFor="internship-customDegree"
                  className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5"
                >
                  Specify Your Degree <span className="text-red-500">*</span>
                </label>
                <input
                  ref={fieldRefs.customDegree}
                  id="internship-customDegree"
                  name="customDegree"
                  type="text"
                  value={formData.customDegree}
                  onChange={(e) => updateField('customDegree', e.target.value)}
                  onBlur={() => handleFieldBlur('customDegree')}
                  aria-invalid={Boolean(fieldErrors.customDegree)}
                  placeholder="Enter your degree"
                  className={getInputClasses('customDegree')}
                />
                {fieldErrors.customDegree && (
                  <p role="alert" className="text-red-600 text-xs mt-1">
                    {fieldErrors.customDegree}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Field 6: Department */}
          <div className="space-y-3">
            <div>
              <label
                htmlFor="internship-department"
                className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5"
              >
                Department <span className="text-red-500">*</span>
              </label>
              <SearchableSelect
                id="internship-department"
                name="department"
                value={formData.department}
                onChange={(selectedDept) => {
                  if (selectedDept !== 'Other') {
                    updateField('department', selectedDept, { customDepartment: '' });
                  } else {
                    updateField('department', selectedDept);
                  }
                }}
                options={departmentOptions}
                pinnedOption={{
                  value: 'Other',
                  label: 'Other',
                  subtitle: 'Enter your department manually'
                }}
                placeholder="Select your department"
                searchPlaceholder="Search department (CSE, B.Com, Data Science...)"
                emptyMessage="No matching department found. Choose 'Other' below to enter it manually."
                hasError={Boolean(fieldErrors.department)}
                buttonRef={fieldRefs.department}
                icon={BookOpen}
              />
              {fieldErrors.department && (
                <p role="alert" className="text-red-600 text-xs mt-1">
                  {fieldErrors.department}
                </p>
              )}
            </div>

            {formData.department === 'Other' && (
              <div>
                <label
                  htmlFor="internship-customDepartment"
                  className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5"
                >
                  Specify Your Department <span className="text-red-500">*</span>
                </label>
                <input
                  ref={fieldRefs.customDepartment}
                  id="internship-customDepartment"
                  name="customDepartment"
                  type="text"
                  value={formData.customDepartment}
                  onChange={(e) => updateField('customDepartment', e.target.value)}
                  onBlur={() => handleFieldBlur('customDepartment')}
                  aria-invalid={Boolean(fieldErrors.customDepartment)}
                  placeholder="Enter your department"
                  className={getInputClasses('customDepartment')}
                />
                {fieldErrors.customDepartment && (
                  <p role="alert" className="text-red-600 text-xs mt-1">
                    {fieldErrors.customDepartment}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Row 4: Internship Domain, Starting Date, Duration */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Field 7: Internship Domain */}
          <div>
            <label
              htmlFor="internship-domain"
              className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5"
            >
              Internship Domain <span className="text-red-500">*</span>
            </label>
            <SearchableSelect
              id="internship-domain"
              name="internshipDomain"
              value={formData.internshipDomain}
              onChange={(selectedDom) => updateField('internshipDomain', selectedDom)}
              options={domainOptions}
              placeholder="Select your internship domain"
              searchPlaceholder="Search internship domains..."
              emptyMessage="No matching internship domain found."
              hasError={Boolean(fieldErrors.internshipDomain)}
              buttonRef={fieldRefs.internshipDomain}
              icon={Briefcase}
            />
            {fieldErrors.internshipDomain && (
              <p role="alert" className="text-red-600 text-xs mt-1">
                {fieldErrors.internshipDomain}
              </p>
            )}
          </div>

          {/* Field 8: Internship Starting Date (Dynamic Dropdown) */}
          <div>
            <label
              htmlFor="internship-startingDate"
              className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5"
            >
              Internship Starting Date <span className="text-red-500">*</span>
            </label>
            {datesStatus === 'empty' || datesStatus === 'unconfigured' ? (
              <div
                ref={fieldRefs.startingDate}
                tabIndex={-1}
                data-testid="starting-dates-empty"
                className="min-h-[44px] px-3.5 py-2.5 text-xs sm:text-sm border border-blue-200 bg-blue-50/50 text-gray-700 rounded-lg flex items-center gap-2"
              >
                <Calendar className="w-4 h-4 text-tech-blue flex-shrink-0" aria-hidden="true" />
                <span>
                  No active internship starting dates are currently available. Please check back
                  shortly.
                </span>
              </div>
            ) : datesStatus === 'error' ? (
              <div
                ref={fieldRefs.startingDate}
                tabIndex={-1}
                data-testid="starting-dates-error"
                className="min-h-[44px] px-3.5 py-2 text-xs sm:text-sm border border-red-200 bg-red-50/60 text-red-700 rounded-lg flex items-center justify-between gap-2"
              >
                <span>{datesErrorMessage || 'Unable to load starting dates.'}</span>
                <button
                  type="button"
                  onClick={loadInternshipDates}
                  className="px-2.5 py-1 rounded-md bg-white border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer flex-shrink-0"
                >
                  Retry
                </button>
              </div>
            ) : (
              <SearchableSelect
                id="internship-startingDate"
                name="startingDate"
                value={formData.startingDate}
                onChange={(selectedDate) => updateField('startingDate', selectedDate)}
                options={startingDateOptions}
                searchable={false}
                clearable={false}
                disabled={datesStatus === 'loading'}
                isLoading={datesStatus === 'loading'}
                loadingLabel="Loading available starting dates..."
                placeholder={
                  datesStatus === 'loading'
                    ? 'Loading available starting dates...'
                    : 'Select your preferred starting date'
                }
                emptyMessage="No active internship starting dates are currently available."
                hasError={Boolean(fieldErrors.startingDate)}
                buttonRef={fieldRefs.startingDate}
                icon={Calendar}
              />
            )}
            {fieldErrors.startingDate && (
              <p role="alert" className="text-red-600 text-xs mt-1">
                {fieldErrors.startingDate}
              </p>
            )}
          </div>

          {/* Field 9: Internship Duration */}
          <div>
            <label
              htmlFor="internship-duration"
              className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5"
            >
              Internship Duration <span className="text-red-500">*</span>
            </label>
            <SearchableSelect
              id="internship-duration"
              name="duration"
              value={formData.duration}
              onChange={(nextDuration) => handleDurationChange(nextDuration)}
              options={durationOptions}
              searchable={false}
              clearable={false}
              placeholder="Select internship duration"
              hasError={Boolean(fieldErrors.duration)}
              buttonRef={fieldRefs.duration}
              icon={Clock}
            />
            {fieldErrors.duration && (
              <p role="alert" className="text-red-600 text-xs mt-1">
                {fieldErrors.duration}
              </p>
            )}
          </div>
        </div>

        {/* Dynamic Custom Duration Input */}
        <AnimatePresence>
          {formData.duration === 'Custom' && (
            <Motion.div
              data-testid="custom-duration-container"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <label
                  htmlFor="internship-customDurationValue"
                  className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5"
                >
                  Custom Internship Duration <span className="text-red-500">*</span>
                </label>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1">
                    <input
                      ref={fieldRefs.customDurationValue}
                      id="internship-customDurationValue"
                      name="customDurationValue"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={formData.customDurationValue}
                      onChange={(e) =>
                        updateField(
                          'customDurationValue',
                          sanitizePositiveIntegerInput(e.target.value).slice(0, 3)
                        )
                      }
                      onBlur={() => handleFieldBlur('customDurationValue')}
                      aria-invalid={Boolean(fieldErrors.customDurationValue)}
                      placeholder="Enter your preferred duration"
                      className={getInputClasses('customDurationValue')}
                    />
                  </div>

                  <div
                    role="group"
                    aria-label="Custom duration unit"
                    className="inline-flex rounded-lg border border-gray-300 bg-white p-1 self-start sm:self-auto"
                  >
                    {CUSTOM_DURATION_UNITS.map((unit) => {
                      const active = formData.customDurationUnit === unit;
                      return (
                        <button
                          key={unit}
                          type="button"
                          onClick={() => updateField('customDurationUnit', unit)}
                          aria-pressed={active}
                          className={`min-h-[36px] px-4 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                            active
                              ? 'bg-gradient-to-r from-tech-blue to-tech-purple text-white shadow-sm'
                              : 'text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          {unit}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {fieldErrors.customDurationValue ? (
                  <p role="alert" className="text-red-600 text-xs mt-1.5">
                    {fieldErrors.customDurationValue}
                  </p>
                ) : (
                  <p className="text-[11px] text-gray-500 mt-1.5">
                    Examples: 45 Days, 4 Months, 6 Months
                  </p>
                )}
              </div>
            </Motion.div>
          )}
        </AnimatePresence>

        {/* Privacy Consent Checkbox */}
        <div className="pt-1">
          <label
            htmlFor="internship-privacyConsent"
            className={`flex items-start gap-3 p-3.5 rounded-xl border transition-colors cursor-pointer select-none ${
              fieldErrors.privacyConsent
                ? 'border-red-400 bg-red-50/40'
                : 'border-gray-200 bg-gray-50/60 hover:border-gray-300'
            }`}
          >
            <input
              ref={fieldRefs.privacyConsent}
              id="internship-privacyConsent"
              name="privacyConsent"
              type="checkbox"
              checked={formData.privacyConsent}
              onChange={(e) => updateField('privacyConsent', e.target.checked)}
              aria-invalid={Boolean(fieldErrors.privacyConsent)}
              className="mt-0.5 w-4 h-4 text-tech-blue border-gray-300 rounded focus:ring-tech-blue cursor-pointer flex-shrink-0"
            />
            <span className="text-xs sm:text-sm text-gray-700 leading-relaxed">
              I agree to Akvora collecting and processing my information for internship application
              and communication purposes. <span className="text-red-500">*</span>
            </span>
          </label>
          {fieldErrors.privacyConsent && (
            <p role="alert" className="text-red-600 text-xs mt-1.5">
              {fieldErrors.privacyConsent}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="inline-flex items-center gap-1.5 text-xs text-gray-500">
            <ShieldCheck className="w-4 h-4 text-tech-green flex-shrink-0" aria-hidden="true" />
            <span>Submitting an application initiates review by the Akvora team.</span>
          </p>

          <Motion.button
            type="submit"
            disabled={isSubmitting}
            whileHover={isSubmitting || prefersReducedMotion ? undefined : { scale: 1.02 }}
            whileTap={isSubmitting || prefersReducedMotion ? undefined : { scale: 0.98 }}
            className="w-full sm:w-auto min-h-[46px] bg-gradient-to-r from-tech-blue to-tech-purple text-white px-8 py-3 rounded-full text-sm sm:text-base font-semibold hover:shadow-xl transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 neon-glow cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Submitting Application...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Submit Application</span>
              </>
            )}
          </Motion.button>
        </div>
      </form>
    </div>
  );
};

export default InternshipForm;
