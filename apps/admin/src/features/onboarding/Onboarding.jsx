import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { step1Schema, step2Schema, step3Schema, step4Schema } from "../../validation/onboarding";
import {
  fetchOnboarding,
  fetchAdminBootstrap,
  updateOnboardingStep1,
  updateOnboardingStep2,
  updateOnboardingStep3,
  updateOnboardingStep4,
  completeOnboarding,
} from "../../services/auth.service";

function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const submittingRef = useRef(false);

  const [step1, setStep1] = useState({
    agencyName: "",
    domain: "",
    registrationNumber: "",
    tagline: "",
    servicesOffered: [],
    regionsServed: [],
    regionsAll: false,
    languagesSupported: [],
    country: "",
    state: "",
    city: "",
    timezone: "",
    addressLine1: "",
    addressLine2: "",
    pincode: "",
    logoUrl: "",
    currency: "",
  });

  const [step2, setStep2] = useState({
    primaryContactName: "",
    primaryContactEmail: "",
    primaryContactPhone: "",
    supportEmail: "",
    brandColor: "",
    brandLogoUrl: "",
    invoicePrefix: "",
  });

  const [step3, setStep3] = useState({
    defaultMarkupType: "percent",
    defaultMarkupValue: 0,
    quotationValidityDays: 0,
    enableWhatsAppLeadCapture: false,
    enableEmailNotifications: true,
  });

  const [step4, setStep4] = useState({
    whatsappProvider: "none",
    whatsappPhoneNumberId: "",
    whatsappAccessToken: "",
    smtpHost: "",
    smtpPort: "",
    smtpUser: "",
    smtpPassword: "",
    paymentProvider: "none",
    paymentKeyId: "",
    paymentKeySecret: "",
  });
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Agent");
  const [invitedTeam, setInvitedTeam] = useState([]);

  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [timezones, setTimezones] = useState([]);
  const [domainStatus, setDomainStatus] = useState({ status: "idle", message: "" });
  const [pincodeMeta, setPincodeMeta] = useState({ city: "", state: "", country: "" });
  const [countryTimezones, setCountryTimezones] = useState({});
  const [step1Error, setStep1Error] = useState("");
  const [step2Error, setStep2Error] = useState("");
  const [currencyMap, setCurrencyMap] = useState({});
  const [countryCurrency, setCountryCurrency] = useState({});
  const [currencyStatus, setCurrencyStatus] = useState({ status: "idle", message: "" });
  const [countryDialCode, setCountryDialCode] = useState("");

  const stepIndicators = [1, 2, 3, 4];

  const serviceOptions = [
    "Flights",
    "Hotels & Stays",
    "Tour Packages",
    "Transportation",
    "Insurance",
    "Visa Assistance",
    "Food & Activities",
    "Other",
  ];

  const regionOptions = [
    "United States",
    "United Kingdom",
    "Canada",
    "Australia",
    "Germany",
    "France",
    "Italy",
    "Spain",
    "Japan",
    "India",
    "Thailand",
    "Singapore",
  ];

  const languageOptions = [
    "English",
    "Spanish",
    "French",
    "German",
    "Italian",
    "Japanese",
    "Mandarin",
    "Hindi",
    "Arabic",
    "Portuguese",
  ];

  const fallbackTimezones = {
    India: ["Asia/Kolkata"],
    "Ivory Coast": ["Africa/Abidjan"],
  };

  useEffect(() => {
    const load = async () => {
      try {
        const bootstrapContext = await fetchAdminBootstrap();
        if (!bootstrapContext?.needsOnboarding) {
          navigate("/admin/dashboard");
          return;
        }

        const data = await fetchOnboarding();
        if (data?.data?.agencyProfile) {
          const profile = data.data.agencyProfile;
          const normalizeString = (value) => (typeof value === "string" ? value : "");
          const normalizeArray = (value) => (Array.isArray(value) ? value : []);
          setStep1((prev) => ({
            ...prev,
            agencyName: normalizeString(profile.agencyName),
            domain: normalizeString(profile.domain),
            registrationNumber: normalizeString(profile.registrationNumber),
            tagline: normalizeString(profile.tagline),
            servicesOffered: normalizeArray(profile.servicesOffered),
            regionsServed: normalizeArray(profile.regionsServed),
            regionsAll: Boolean(profile.regionsAll),
            languagesSupported: normalizeArray(profile.languagesSupported),
            country: normalizeString(profile.country),
            state: normalizeString(profile.state),
            city: normalizeString(profile.city),
            timezone: normalizeString(profile.timezone),
            addressLine1: normalizeString(profile.addressLine1),
            addressLine2: normalizeString(profile.addressLine2),
            pincode: normalizeString(profile.pincode),
            logoUrl: normalizeString(profile.logoUrl),
            currency: normalizeString(profile.currency),
          }));
        }
        if (data?.data?.contact) {
          const contact = data.data.contact;
          setStep2((prev) => ({
            ...prev,
            primaryContactName: contact?.primaryContactName || "",
            primaryContactEmail: contact?.primaryContactEmail || "",
            primaryContactPhone: contact?.primaryContactPhone || "",
            supportEmail: contact?.supportEmail || "",
            brandColor: contact?.brandColor || "",
            brandLogoUrl: contact?.brandLogoUrl || "",
            invoicePrefix: contact?.invoicePrefix || "",
          }));
        }
        if (data?.data?.preferences) {
          const preferences = data.data.preferences;
          setStep3((prev) => ({
            ...prev,
            defaultMarkupType: preferences?.defaultMarkupType || "percent",
            defaultMarkupValue: Number(preferences?.defaultMarkupValue ?? 0),
            quotationValidityDays: Number(preferences?.quotationValidityDays ?? 0),
            enableWhatsAppLeadCapture: Boolean(preferences?.enableWhatsAppLeadCapture),
            enableEmailNotifications: preferences?.enableEmailNotifications ?? true,
          }));
        }
        if (data?.data?.integrations) {
          const integrations = data.data.integrations;
          setStep4((prev) => ({
            ...prev,
            whatsappProvider: integrations?.whatsappProvider || "none",
            whatsappPhoneNumberId: integrations?.whatsappPhoneNumberId || "",
            whatsappAccessToken: "",
            smtpHost: integrations?.smtpHost || "",
            smtpPort: integrations?.smtpPort ? String(integrations.smtpPort) : "",
            smtpUser: integrations?.smtpUser || "",
            smtpPassword: "",
            paymentProvider: integrations?.paymentProvider || "none",
            paymentKeyId: integrations?.paymentKeyId || "",
            paymentKeySecret: "",
          }));
        }
        if (data?.currentStep) {
          setStep(data.currentStep);
        }
        if (bootstrapContext?.agency?.email || bootstrapContext?.user?.email || bootstrapContext?.agency?.phone) {
          setStep2((prev) => ({
            ...prev,
            primaryContactEmail:
              prev.primaryContactEmail || bootstrapContext?.agency?.email || bootstrapContext?.user?.email || "",
            primaryContactPhone: prev.primaryContactPhone || bootstrapContext?.agency?.phone || "",
          }));
        }
      } catch (error) {
        toast.error("Unable to load onboarding data");
      } finally {
        setInitialLoading(false);
      }
    };

    load();
  }, []);

  useEffect(() => {
    const loadCountries = async () => {
      try {
        const response = await fetch("https://countriesnow.space/api/v0.1/countries/positions");
        const result = await response.json();
        if (result?.data) {
          const list = result.data.map((item) => item.name).filter(Boolean);
          setCountries(list);
        }
      } catch (error) {
        toast.error("Unable to load countries");
      }
    };

    const loadCurrencies = async () => {
      try {
        const response = await fetch("https://countriesnow.space/api/v0.1/countries/currency");
        const result = await response.json();
        if (result?.data) {
          const map = {};
          result.data.forEach((item) => {
            if (item?.country && item?.currency) {
              map[item.country] = item.currency;
            }
          });
          setCurrencyMap(map);
        }
      } catch (error) {
        setCurrencyStatus({ status: "error", message: "Unable to load currency list" });
      }
    };

    loadCountries();
    loadCurrencies();
  }, []);

  useEffect(() => {
    const loadStates = async () => {
      if (!step1.country) {
        setStates([]);
        return;
      }
      try {
        const response = await fetch("https://countriesnow.space/api/v0.1/countries/states", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ country: step1.country }),
        });
        const result = await response.json();
        const list = result?.data?.states?.map((item) => item.name).filter(Boolean) || [];
        setStates(list);
      } catch (error) {
        toast.error("Unable to load states");
      }
    };

    loadStates();
  }, [step1.country]);

  useEffect(() => {
    const loadCities = async () => {
      if (!step1.country || !step1.state) {
        setCities([]);
        return;
      }
      try {
        const response = await fetch("https://countriesnow.space/api/v0.1/countries/state/cities", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ country: step1.country, state: step1.state }),
        });
        const result = await response.json();
        const list = result?.data || [];
        setCities(list);
      } catch (error) {
        toast.error("Unable to load cities");
      }
    };

    loadCities();
  }, [step1.country, step1.state]);

  useEffect(() => {
    const loadCountryMeta = async () => {
      if (!step1.country) {
        setTimezones([]);
        setCurrencyStatus({ status: "idle", message: "" });
        setStep1((prev) => ({ ...prev, currency: "" }));
        setCountryDialCode("");
        return;
      }

      if (countryTimezones[step1.country]) {
        setTimezones(countryTimezones[step1.country]);
      }

      if (countryCurrency[step1.country]) {
        setCurrencyStatus({ status: "ready", message: "Auto-detected" });
        setStep1((prev) => ({ ...prev, currency: countryCurrency[step1.country] }));
      }

      if (countryTimezones[step1.country] && countryCurrency[step1.country] && countryDialCode) {
        return;
      }

      try {
        const response = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(step1.country)}`);
        if (!response.ok) {
          throw new Error("Country meta fetch failed");
        }
        const result = await response.json();
        const record = Array.isArray(result)
          ? result.find((item) => item?.name?.common?.toLowerCase?.() === step1.country.toLowerCase()) || result[0]
          : null;
        const tzList = record?.timezones?.length ? record.timezones : fallbackTimezones[step1.country] || ["UTC"];
        const currencyCodes = record?.currencies ? Object.keys(record.currencies) : [];
        const currencyCode = currencyCodes[0] || currencyMap[step1.country] || "";
        const dialRoot = record?.idd?.root || "";
        const dialSuffix = Array.isArray(record?.idd?.suffixes) ? record.idd.suffixes[0] : "";
        const dialCode = `${dialRoot}${dialSuffix}` || "";

        setCountryTimezones((prev) => ({ ...prev, [step1.country]: tzList }));
        setTimezones(tzList);

        if (currencyCode) {
          setCountryCurrency((prev) => ({ ...prev, [step1.country]: currencyCode }));
          setCurrencyStatus({ status: "ready", message: "Auto-detected" });
          setStep1((prev) => (prev.currency === currencyCode ? prev : { ...prev, currency: currencyCode }));
        } else {
          setCurrencyStatus({ status: "error", message: "Currency not found for this country" });
          setStep1((prev) => (prev.currency ? { ...prev, currency: "" } : prev));
        }

        if (dialCode) {
          setCountryDialCode(dialCode);
        }
      } catch (error) {
        const fallback = fallbackTimezones[step1.country] || ["UTC"];
        setCountryTimezones((prev) => ({ ...prev, [step1.country]: fallback }));
        setTimezones(fallback);

        const fallbackCurrencyMap = {
          India: "INR",
          "United States": "USD",
          "United Kingdom": "GBP",
          Canada: "CAD",
          Australia: "AUD",
          Germany: "EUR",
          France: "EUR",
          Italy: "EUR",
          Spain: "EUR",
          Japan: "JPY",
          Singapore: "SGD",
          Thailand: "THB",
        };
        const fallbackCurrency = currencyMap[step1.country] || fallbackCurrencyMap[step1.country] || "";
        if (fallbackCurrency) {
          setCountryCurrency((prev) => ({ ...prev, [step1.country]: fallbackCurrency }));
          setCurrencyStatus({ status: "ready", message: "Auto-detected" });
          setStep1((prev) => (prev.currency === fallbackCurrency ? prev : { ...prev, currency: fallbackCurrency }));
        } else {
          setCurrencyStatus({ status: "error", message: "Currency not found for this country" });
          setStep1((prev) => (prev.currency ? { ...prev, currency: "" } : prev));
        }

        const fallbackDialCodes = {
          India: "+91",
          "United States": "+1",
          "United Kingdom": "+44",
          Canada: "+1",
          Australia: "+61",
          Germany: "+49",
          France: "+33",
          Italy: "+39",
          Spain: "+34",
          Japan: "+81",
          Singapore: "+65",
          Thailand: "+66",
        };
        if (fallbackDialCodes[step1.country]) {
          setCountryDialCode(fallbackDialCodes[step1.country]);
        }
      }
    };

    loadCountryMeta();
  }, [currencyMap, step1.country]);

  useEffect(() => {
    if (!timezones.length) {
      return;
    }
    if (!step1.timezone) {
      setStep1((prev) => ({ ...prev, timezone: timezones[0] }));
    }
  }, [step1.timezone, timezones]);

  useEffect(() => {
    if (!timezones.length) {
      return;
    }
    if (!step1.timezone) {
      setStep1((prev) => ({ ...prev, timezone: timezones[0] }));
    }
  }, [step1.timezone, timezones]);

  useEffect(() => {
    if (!step1.domain) {
      setDomainStatus({ status: "idle", message: "" });
      return;
    }
    const handler = setTimeout(async () => {
      try {
        setDomainStatus({ status: "checking", message: "Checking domain..." });
        const response = await fetch(
          `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(step1.domain)}&type=A`,
          { headers: { Accept: "application/dns-json" } }
        );
        const result = await response.json();
        if (result?.Answer?.length) {
          setDomainStatus({ status: "valid", message: "Domain found" });
        } else {
          setDomainStatus({ status: "invalid", message: "Domain not found" });
        }
      } catch (error) {
        setDomainStatus({ status: "invalid", message: "Unable to verify domain" });
      }
    }, 700);

    return () => clearTimeout(handler);
  }, [step1.domain]);

  const handlePincodeBlur = async () => {
    if (!step1.pincode || step1.pincode.length < 5) {
      setPincodeMeta({ city: "", state: "", country: "" });
      return;
    }
    try {
      const response = await fetch(`https://api.postalpincode.in/pincode/${step1.pincode}`);
      const result = await response.json();
      if (Array.isArray(result) && result[0]?.Status === "Success") {
        const office = result[0]?.PostOffice?.[0];
        setPincodeMeta({
          city: office?.District || "",
          state: office?.State || "",
          country: office?.Country || "",
        });
      } else {
        setPincodeMeta({ city: "", state: "", country: "" });
      }
    } catch (error) {
      setPincodeMeta({ city: "", state: "", country: "" });
    }
  };

  const toggleArrayValue = (list, value) => {
    if (list.includes(value)) {
      return list.filter((item) => item !== value);
    }
    return [...list, value];
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleContinue = async () => {
    if (loading || submittingRef.current) {
      return;
    }
    if (step === 1) {
      const parsed = step1Schema.safeParse(step1);
      if (!parsed.success) {
        const message = parsed.error.issues[0]?.message || "Fix step 1 fields";
        setStep1Error(message);
        toast.error(message);
        return;
      }
      setLoading(true);
      setStep1Error("");
      try {
        await updateOnboardingStep1(parsed.data);
        setStep(2);
      } catch (error) {
        toast.error("Unable to save step 1");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (step === 2) {
      const trimmedPhone = step2.primaryContactPhone.trim();
      const dialCodeDigits = countryDialCode.replace("+", "");
      const hasDialCode = trimmedPhone.startsWith("+") || trimmedPhone.startsWith(dialCodeDigits);
      const normalizedPhone = hasDialCode ? trimmedPhone : `${countryDialCode || ""}${trimmedPhone}`;
      const parsed = step2Schema.safeParse({ ...step2, primaryContactPhone: normalizedPhone.trim() });
      if (!parsed.success) {
        const message = parsed.error.issues[0]?.message || "Fix step 2 fields";
        setStep2Error(message);
        toast.error(message);
        return;
      }
      setStep2Error("");
      setLoading(true);
      try {
        await updateOnboardingStep2(parsed.data);
        setStep(3);
      } catch (error) {
        toast.error("Unable to save step 2");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (step === 3) {
      const parsed = step3Schema.safeParse(step3);
      if (!parsed.success) {
        toast.error(parsed.error.issues[0]?.message || "Fix step 3 fields");
        return;
      }
      setLoading(true);
      try {
        await updateOnboardingStep3(parsed.data);
        setStep(4);
      } catch (error) {
        toast.error("Unable to save step 3");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (step === 4) {
      const payload = {
        ...step4,
        smtpPort: step4.smtpPort === "" ? undefined : Number(step4.smtpPort),
      };
      const parsed = step4Schema.safeParse(payload);
      if (!parsed.success) {
        toast.error(parsed.error.issues[0]?.message || "Fix step 4 fields");
        return;
      }
      setLoading(true);
      submittingRef.current = true;
      try {
        await updateOnboardingStep4(parsed.data);
        await completeOnboarding();
        navigate("/admin/dashboard");
      } catch (error) {
        toast.error("Unable to save step 4");
      } finally {
        setLoading(false);
        submittingRef.current = false;
      }
    }
  };

  if (initialLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-red-50">
      <div className="bg-white/90 backdrop-blur-sm shadow-sm border-b border-orange-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-2xl font-bold text-orange-600" style={{ fontFamily: "Pacifico, serif" }}>Travnet.io</h1>
            <div className="flex items-center space-x-4">
              {stepIndicators.map((num, index) => (
                <div key={num} className="flex items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 
                      ${step === num ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md" :
                      step > num ? "bg-orange-500 text-white" : "bg-white text-gray-400 border border-gray-300"}`}
                  >
                    {num}
                  </div>
                  {index < stepIndicators.length - 1 && (
                    <div className="w-8 h-0.5 mx-2 rounded-full transition-all duration-300 bg-gray-200"></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg border border-orange-100 overflow-hidden">
          <div className="px-6 py-8">
            {step === 1 && (
              <div>
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <i className="ri-building-line text-2xl text-white"></i>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Tell us about your agency</h2>
                  <p className="text-gray-600 max-w-lg mx-auto">This helps Travnet.io tailor the marketplace and recommendations for your business.</p>
                </div>

                <div className="space-y-6">
                  <div className="bg-gradient-to-br from-orange-50 to-pink-50 rounded-xl p-6 border border-orange-200">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                      <i className="ri-building-line text-orange-500 mr-3"></i>Agency Profile
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Agency Name</label>
                        <input className="w-full px-4 py-3 border border-orange-200 rounded-lg" value={step1.agencyName} onChange={(e) => setStep1({ ...step1, agencyName: e.target.value })} />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Domain</label>
                        <input className="w-full px-4 py-3 border border-orange-200 rounded-lg" value={step1.domain} onChange={(e) => setStep1({ ...step1, domain: e.target.value })} />
                        {domainStatus.message && (
                          <p className={`mt-1 text-xs ${domainStatus.status === "valid" ? "text-green-600" : domainStatus.status === "checking" ? "text-gray-500" : "text-red-600"}`}>{domainStatus.message}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Country</label>
                        <select className="w-full px-4 py-3 border border-orange-200 rounded-lg" value={step1.country} onChange={(e) => setStep1({ ...step1, country: e.target.value, state: "", city: "", timezone: "" })}>
                          <option value="">Select Country</option>
                          {countries.map((country) => (
                            <option key={country} value={country}>{country}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">State</label>
                        <select className="w-full px-4 py-3 border border-orange-200 rounded-lg" value={step1.state} onChange={(e) => setStep1({ ...step1, state: e.target.value, city: "" })} disabled={!states.length}>
                          <option value="">Select State</option>
                          {states.map((state) => (
                            <option key={state} value={state}>{state}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">City</label>
                        <select className="w-full px-4 py-3 border border-orange-200 rounded-lg" value={step1.city} onChange={(e) => setStep1({ ...step1, city: e.target.value })} disabled={!cities.length}>
                          <option value="">Select City</option>
                          {cities.map((city) => (
                            <option key={city} value={city}>{city}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Timezone</label>
                        <select className="w-full px-4 py-3 border border-orange-200 rounded-lg" value={step1.timezone} onChange={(e) => setStep1({ ...step1, timezone: e.target.value })} disabled={!timezones.length}>
                          <option value="">Select Timezone</option>
                          {timezones.map((timezone) => (
                            <option key={timezone} value={timezone}>{timezone}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Address Line 1</label>
                        <input className="w-full px-4 py-3 border border-orange-200 rounded-lg" value={step1.addressLine1} onChange={(e) => setStep1({ ...step1, addressLine1: e.target.value })} />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Address Line 2</label>
                        <input className="w-full px-4 py-3 border border-orange-200 rounded-lg" value={step1.addressLine2} onChange={(e) => setStep1({ ...step1, addressLine2: e.target.value })} />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Pincode</label>
                        <input className="w-full px-4 py-3 border border-orange-200 rounded-lg" value={step1.pincode} onBlur={handlePincodeBlur} onChange={(e) => setStep1({ ...step1, pincode: e.target.value })} />
                        {(pincodeMeta.city || pincodeMeta.state || pincodeMeta.country) && (
                          <p className="mt-1 text-xs text-gray-500">
                            {pincodeMeta.city} {pincodeMeta.state ? `, ${pincodeMeta.state}` : ""} {pincodeMeta.country ? `, ${pincodeMeta.country}` : ""}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Logo URL (Optional)</label>
                        <input className="w-full px-4 py-3 border border-orange-200 rounded-lg" value={step1.logoUrl} onChange={(e) => setStep1({ ...step1, logoUrl: e.target.value })} />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Registration Number (Optional)</label>
                        <input className="w-full px-4 py-3 border border-orange-200 rounded-lg" value={step1.registrationNumber} onChange={(e) => setStep1({ ...step1, registrationNumber: e.target.value })} />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Currency</label>
                        <input
                          className="w-full px-4 py-3 border border-orange-200 rounded-lg bg-gray-50"
                          value={step1.currency}
                          readOnly
                        />
                        {currencyStatus.message && (
                          <p className={`mt-1 text-xs ${currencyStatus.status === "ready" ? "text-green-600" : "text-red-600"}`}>
                            {currencyStatus.message}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="mt-4">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Tagline / Short Description</label>
                      <textarea
                        className="w-full px-4 py-3 border border-orange-200 rounded-lg"
                        rows="3"
                        maxLength="200"
                        value={step1.tagline}
                        onChange={(e) => setStep1({ ...step1, tagline: e.target.value })}
                        placeholder="Describe your agency in a few words..."
                      ></textarea>
                      <p className="text-xs text-gray-500 mt-1 text-right">{step1.tagline.length}/200 characters</p>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-orange-50 to-pink-50 rounded-xl p-6 border border-orange-200">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                      <i className="ri-service-line text-orange-500 mr-3"></i>Services Offered
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {serviceOptions.map((service) => (
                        <label key={service} className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-white/80 cursor-pointer transition-all duration-200 bg-white/60 border-orange-200 hover:border-orange-400 hover:shadow-sm">
                          <input
                            className="w-4 h-4 text-orange-500 border border-orange-300 rounded focus:ring-orange-500 focus:ring-2"
                            type="checkbox"
                            checked={step1.servicesOffered.includes(service)}
                            onChange={() =>
                              setStep1((prev) => ({
                                ...prev,
                                servicesOffered: toggleArrayValue(prev.servicesOffered, service),
                              }))
                            }
                          />
                          <span className="text-xs font-medium text-gray-700">{service}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-orange-50 to-pink-50 rounded-xl p-6 border border-orange-200">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                      <i className="ri-global-line text-orange-500 mr-3"></i>Regions Served
                    </h3>
                    <div className="mb-4">
                      <label className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-white/80 cursor-pointer transition-all duration-200 bg-white/60 border-orange-300">
                        <input
                          className="w-4 h-4 text-orange-500 border border-orange-400 rounded focus:ring-orange-500 focus:ring-2"
                          type="checkbox"
                          checked={step1.regionsAll}
                          onChange={(e) =>
                            setStep1((prev) => ({
                              ...prev,
                              regionsAll: e.target.checked,
                              regionsServed: e.target.checked ? [] : prev.regionsServed,
                            }))
                          }
                        />
                        <span className="font-semibold text-orange-600 flex items-center">
                          <i className="ri-earth-line mr-2"></i>Global / All Countries
                        </span>
                      </label>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto bg-white/60 rounded-lg p-4 border border-orange-200">
                      {regionOptions.map((region) => (
                        <label key={region} className="flex items-center space-x-2 p-2 border rounded-lg hover:bg-white/80 cursor-pointer transition-all duration-200 bg-white/50 border-orange-200 hover:border-orange-300">
                          <input
                            className="w-3 h-3 text-orange-500 border border-orange-300 rounded focus:ring-orange-500 focus:ring-2"
                            type="checkbox"
                            disabled={step1.regionsAll}
                            checked={step1.regionsServed.includes(region)}
                            onChange={() =>
                              setStep1((prev) => ({
                                ...prev,
                                regionsServed: toggleArrayValue(prev.regionsServed, region),
                              }))
                            }
                          />
                          <span className="text-xs font-medium text-gray-700">{region}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-orange-50 to-pink-50 rounded-xl p-6 border border-orange-200">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                      <i className="ri-translate-2 text-orange-500 mr-3"></i>Languages Supported (Optional)
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                      {languageOptions.map((language) => (
                        <label key={language} className="flex items-center space-x-2 p-2 border rounded-lg hover:bg-white/80 cursor-pointer transition-all duration-200 bg-white/60 border-orange-200 hover:border-orange-300">
                          <input
                            className="w-3 h-3 text-orange-500 border border-orange-300 rounded focus:ring-orange-500 focus:ring-2"
                            type="checkbox"
                            checked={step1.languagesSupported.includes(language)}
                            onChange={() =>
                              setStep1((prev) => ({
                                ...prev,
                                languagesSupported: toggleArrayValue(prev.languagesSupported, language),
                              }))
                            }
                          />
                          <span className="text-xs font-medium text-gray-700">{language}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                {step1Error && <p className="text-sm text-red-600 mt-4">{step1Error}</p>}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <i className="ri-contacts-line text-2xl text-white"></i>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Contact & Branding</h2>
                  <p className="text-gray-600 max-w-lg mx-auto">Add your primary contact details and brand preferences.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input className="w-full px-4 py-3 border rounded-lg" placeholder="Primary Contact Name (Optional)" value={step2.primaryContactName} onChange={(e) => setStep2({ ...step2, primaryContactName: e.target.value })} />
                  <input className="w-full px-4 py-3 border rounded-lg" placeholder="Primary Contact Email *" value={step2.primaryContactEmail} onChange={(e) => setStep2({ ...step2, primaryContactEmail: e.target.value })} required />
                  <div className="flex">
                    <input
                      className="w-24 px-3 py-3 border rounded-l-lg bg-gray-50 text-sm text-gray-600"
                      value={countryDialCode || "+"}
                      readOnly
                    />
                    <input
                      className="w-full px-4 py-3 border rounded-r-lg border-l-0"
                      placeholder="Primary Contact Phone *"
                      value={step2.primaryContactPhone}
                      onChange={(e) => setStep2({ ...step2, primaryContactPhone: e.target.value })}
                      required
                    />
                  </div>
                  <input className="w-full px-4 py-3 border rounded-lg" placeholder="Support Email" value={step2.supportEmail} onChange={(e) => setStep2({ ...step2, supportEmail: e.target.value })} />
                  <input className="w-full px-4 py-3 border rounded-lg" placeholder="Brand Color" value={step2.brandColor} onChange={(e) => setStep2({ ...step2, brandColor: e.target.value })} />
                  <input className="w-full px-4 py-3 border rounded-lg" placeholder="Brand Logo URL" value={step2.brandLogoUrl} onChange={(e) => setStep2({ ...step2, brandLogoUrl: e.target.value })} />
                  <input className="w-full px-4 py-3 border rounded-lg" placeholder="Invoice Prefix" value={step2.invoicePrefix} onChange={(e) => setStep2({ ...step2, invoicePrefix: e.target.value })} />
                </div>
                {step2Error && <p className="text-sm text-red-600">{step2Error}</p>}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <i className="ri-user-add-line text-2xl text-white"></i>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Invite your team</h2>
                  <p className="text-gray-600 max-w-lg mx-auto">
                    Add teammates now or continue and invite later. You can manage roles anytime from Settings.
                  </p>
                </div>
                <div className="bg-white border border-orange-100 rounded-xl p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_180px_120px] gap-3">
                    <input
                      className="w-full px-4 py-3 border rounded-lg"
                      placeholder="Email address"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                    />
                    <select
                      className="w-full px-4 py-3 border rounded-lg"
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value)}
                    >
                      <option>Agent</option>
                      <option>Admin</option>
                      <option>Finance</option>
                      <option>Viewer</option>
                    </select>
                    <button
                      type="button"
                      className="px-4 py-3 rounded-lg bg-orange-500 text-white font-semibold"
                      onClick={() => {
                        if (!inviteEmail || !inviteEmail.includes("@")) {
                          toast.error("Enter a valid email");
                          return;
                        }
                        setInvitedTeam((prev) => [...prev, { email: inviteEmail, role: inviteRole }]);
                        setInviteEmail("");
                        setInviteRole("Agent");
                      }}
                    >
                      Add
                    </button>
                  </div>
                  {invitedTeam.length > 0 && (
                    <div className="border border-orange-100 rounded-lg divide-y">
                      {invitedTeam.map((member, index) => (
                        <div key={`${member.email}-${index}`} className="flex items-center justify-between px-4 py-2 text-sm">
                          <div className="text-gray-700">{member.email}</div>
                          <div className="text-gray-500">{member.role}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <i className="ri-compass-3-line text-2xl text-white"></i>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">You're all set</h2>
                  <p className="text-gray-600 max-w-lg mx-auto">Take a quick tour of your dashboard or jump in and start working.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    type="button"
                    className="px-6 py-3 rounded-lg bg-orange-500 text-white font-semibold"
                    onClick={handleContinue}
                  >
                    Take Guided Tour
                  </button>
                  <button
                    type="button"
                    className="px-6 py-3 rounded-lg border border-orange-200 text-orange-600 font-semibold"
                    onClick={handleContinue}
                  >
                    Skip for now
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-between items-center mt-8 pt-6 border-t border-orange-200">
              <button
                onClick={handleBack}
                disabled={step === 1 || loading}
                className={`px-6 py-3 rounded-lg font-semibold whitespace-nowrap cursor-pointer transition-all duration-300 flex items-center 
                  ${step === 1 ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
              >
                <i className="ri-arrow-left-line mr-2"></i>Back
              </button>

              <div className="text-center">
                <div className="flex space-x-1 mb-2">
                  {stepIndicators.map((num) => (
                    <div key={num} className={`w-2 h-2 rounded-full transition-all duration-300 ${step === num ? "bg-orange-500" : "bg-gray-300"}`}></div>
                  ))}
                </div>
                <span className="text-xs text-gray-500">Step {step} of 4</span>
              </div>

              <button
                onClick={handleContinue}
                disabled={loading}
                className="px-8 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-semibold hover:from-orange-600 hover:to-red-600 transition-all duration-300 whitespace-nowrap cursor-pointer shadow-md hover:shadow-lg flex items-center"
              >
                {loading ? "Saving..." : step === 4 ? "Finish" : "Continue"}
                <i className="ri-arrow-right-line ml-2"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Onboarding;
