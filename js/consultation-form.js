/* ==========================================================================
   KLAPROOS INTERIEUR — Consultation Form Handler
   Client-side validation, submission, state management
   ========================================================================== */

import { SERVICES } from './data/services.js';

(function() {
  'use strict';
  
  const CONFIG = {
    apiEndpoint: '/api/consultation',
    turnstileSiteKey: '0x4AAAAAAFZI2BSYdierHXo5',
    maxDescriptionLength: 3000,
    maxNotesLength: 3000,
    source: 'consultation-page'
  };
  
  let isSubmitting = false;
  let turnstileWidget = null;
  let turnstileToken = null;
  
  // Elements
  const form = document.getElementById('consultationForm');
  const submitBtn = document.getElementById('submitBtn');
  const formContainer = document.getElementById('formContainer');
  const successContainer = document.getElementById('successContainer');
  const formError = document.getElementById('formError');
  const formErrorText = document.getElementById('formErrorText');
  
  // Fields
  const nameField = document.getElementById('cons-name');
  const phoneField = document.getElementById('cons-phone');
  const emailField = document.getElementById('cons-email');
  const serviceField = document.getElementById('cons-service');
  const contactMethodField = document.getElementById('cons-contact-method');
  const descriptionField = document.getElementById('cons-description');
  const budgetField = document.getElementById('cons-budget');
  const timingField = document.getElementById('cons-timing');
  const notesField = document.getElementById('cons-notes');
  const websiteField = document.getElementById('cons-website');
  
  const isFa = document.documentElement.lang.startsWith('fa') || document.documentElement.dir === 'rtl' || window.location.pathname.includes('/fa');
  const isNl = document.documentElement.lang.startsWith('nl') || (!isFa && !window.location.pathname.includes('/en'));

  const FA_SERVICE_DESCRIPTIONS = {
    'Online Interior Advice': 'مشاوره آنلاین، بررسی عکس‌ها و نقشه فضا، تحلیل سبک، رنگ‌بندی، چیدمان، مبلمان، نورپردازی و متریال‌ها، همراه با ارائه پیشنهادات جامع طراحی.',
    'Home Visit Advice': 'بازدید حضوری، بررسی میدانی فضا، نور طبیعی، ابعاد، سبک زندگی، چیدمان، رنگ‌بندی، مبلمان، نورپردازی و متریال‌ها، همراه با مشاوره تخصصی در محل.',
    'Room Refresh': 'طراحی یک اتاق مشخص شامل مودبورد، پالت رنگ، پلان چیدمان، انتخاب مبلمان، نورپردازی، دکوراسیون، متریال‌ها، رندرهای سه‌بعدی و راهنمای خرید.',
    'Complete Room': 'طراحی جامع و سفارشی یک اتاق شامل نماهای متعدد سه‌بعدی، پلان دقیق چیدمان، نورپردازی تخصصی، متریال‌ها، مبلمان سفارشی و راهنمای کامل خرید.',
    'Whole Home': 'کانسپت کامل طراحی برای تمام فضاهای خانه شامل سبک یکپارچه، پالت رنگ، مودبوردها، پلان‌های چیدمان، مدل‌سازی سه‌بعدی، نورپردازی، مبلمان و راهنمای خرید کل خانه.',
    'Design & Shop': 'طراحی جامع داخلی به همراه انتخاب دقیق محصولات، مدیریت کامل سفارش‌ها و خرید، هماهنگی تحویل اختصاصی و چیدمان نهایی.',
    'Signature Home': 'بالاترین سطح خدمات آتلیه برای کل خانه شامل کانسپت لوکس، مودبورد، پلان‌ها، رندرهای سه‌بعدی واقع‌گرایانه، نورپردازی معماری، مبلمان اختصاصی، آثار هنری، مدیریت کامل فرآیند خرید، تحویل ویژه و چیدمان نهایی.'
  };

  const NL_SERVICE_DESCRIPTIONS = {
    'Online Interior Advice': 'Online video adviesgesprek, beoordeling van foto’s en plattegrond, kleur- en materiaaladvies, meubel- en indelingssuggesties en een digitaal actieplan na afloop.',
    'Home Visit Advice': 'Persoonlijk adviesbezoek van 2 uur aan uw woning in Nederland. Beoordeling van daglichtinval, ruimtelijke verhoudingen, testen van stalen en praktisch advies ter plekke.',
    'Room Refresh': 'Transformatie van één vertrek zonder ingrijpende verbouwing: 2D-plattegrond, sfeerconcept, kleur- en materiaalplan, verlichtingsadvies en complete shoppinglijst.',
    'Complete Room': 'Grondig integraal ontwerp voor één vertrek met fotorealistische 3D-visualisaties, maatwerktekeningen voor kasten of keuken, technisch lichtplan en stalenbox.',
    'Whole Home': 'Compleet interieurarchitectuur totaalconcept voor uw gehele woning: uniforme esthetiek, 2D-routing, 3D-renders van alle hoofdvertrekken, maatwerk en lichtplan.',
    'Design & Shop': 'Integraal ontwerp gecombineerd met volledige ontzorging bij inkoop, levering en kwaliteitscontrole met ateliercondities en afstyling op locatie.',
    'Signature Home': 'Ons meest exclusieve turnkey topsegment: esthetische directievoering, uniek handgemaakt atelier meubilair, kunstcuratie, high-end maatwerk en instapklare oplevering.'
  };

  // Service descriptions
  const serviceDescriptions = {};
  SERVICES.forEach(s => {
    serviceDescriptions[s.value] = s.shortDesc;
  });

  const MSG = {
    nameRequired: isFa ? 'لطفاً نام و نام خانوادگی خود را وارد کنید.' : (isNl ? 'Vul alstublieft uw volledige naam in.' : 'Please enter your name.'),
    nameMin: isFa ? 'نام باید حداقل ۲ حرف باشد.' : (isNl ? 'Naam moet minimaal 2 letters bevatten.' : 'Name must be at least 2 characters.'),
    phoneRequired: isFa ? 'لطفاً شماره تماس خود را وارد کنید.' : (isNl ? 'Vul alstublieft uw telefoonnummer in.' : 'Please enter your phone number.'),
    phoneInvalid: isFa ? 'لطفاً یک شماره تماس معتبر وارد کنید (مثال: ۰۹۱۲۱۲۳۴۵۶۷ یا ۳۱۶۱۲۳۴۵۶۷۸+).' : (isNl ? 'Vul een geldig telefoonnummer in (bijv. +31 6 12345678).' : 'Please enter a valid phone number.'),
    emailRequired: isFa ? 'لطفاً آدرس ایمیل خود را وارد کنید.' : (isNl ? 'Vul alstublieft uw e-mailadres in.' : 'Please enter your email address.'),
    emailInvalid: isFa ? 'لطفاً یک آدرس ایمیل معتبر وارد کنید.' : (isNl ? 'Vul een geldig e-mailadres in (bijv. naam@domein.nl).' : 'Please enter a valid email address.'),
    serviceRequired: isFa ? 'لطفاً نوع خدمت مورد نظر خود را انتخاب کنید.' : (isNl ? 'Selecteer alstublieft de gewenste dienst.' : 'Please select a service type.'),
    descRequired: isFa ? 'لطفاً مختصری درباره پروژه یا فضای خود بنویسید.' : (isNl ? 'Beschrijf uw project of ruimte alstublieft.' : 'Please describe your project.'),
    descMin: isFa ? 'لطفاً توضیحات بیشتری بنویسید (حداقل ۱۰ کاراکتر).' : (isNl ? 'Geef alstublieft iets meer details (minimaal 10 tekens).' : 'Please provide at least 10 characters.'),
    captchaRequired: isFa ? 'لطفاً اعتبارسنجی امنیتی را تکمیل کنید.' : (isNl ? 'Voltooi de beveiligingscontrole alstublieft.' : 'Please complete the verification.'),
    formErrorGeneral: isFa ? 'لطفاً خطاهای مشخص‌شده در فرم را برطرف کرده و دوباره تلاش کنید.' : (isNl ? 'Corrigeer de gemarkeerde velden en probeer het opnieuw.' : 'Please correct the errors above and try again.'),
    serverErrorDefault: isFa ? 'خطایی در ثبت اطلاعات رخ داد. لطفاً مجدداً امتحان کنید.' : (isNl ? 'Er is iets misgegaan. Probeer het later opnieuw.' : 'Something went wrong. Please try again.'),
    networkError: isFa ? 'خطای اتصال به شبکه. لطفاً اتصال اینترنت خود را بررسی کرده و دوباره تلاش کنید.' : (isNl ? 'Netwerkfout. Controleer uw internetverbinding en probeer het opnieuw.' : 'Network error. Please check your connection and try again.')
  };
  
  function isRealTurnstileKey(key) {
    return Boolean(key && typeof key === 'string' && key.startsWith('0x') && !key.includes('PLACEHOLDER'));
  }

  function init() {
    if (!form) return;
    
    // Set Turnstile site key
    const turnstileEl = document.getElementById('turnstile-widget');
    if (turnstileEl) {
      if (isRealTurnstileKey(CONFIG.turnstileSiteKey)) {
        turnstileEl.setAttribute('data-sitekey', CONFIG.turnstileSiteKey);
      } else {
        const parent = turnstileEl.closest('.form-captcha') || turnstileEl;
        parent.style.display = 'none';
        turnstileToken = 'dev-token';
      }
    } else if (!isRealTurnstileKey(CONFIG.turnstileSiteKey)) {
      turnstileToken = 'dev-token';
    }
    
    // Turnstile callback
    window.turnstileCallback = function(token) {
      turnstileToken = token;
      clearError(document.getElementById('turnstile-error'));
    };
    
    // Character counters
    initCharCounters();
    
    // Service description
    serviceField.addEventListener('change', updateServiceDescription);
    
    // Field validation
    [nameField, phoneField, emailField, serviceField, descriptionField].forEach(field => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        const errorEl = document.getElementById(`${field.id}-error`);
        if (errorEl && errorEl.textContent) {
          validateField(field);
        }
      });
    });
    
    // Form submit
    form.addEventListener('submit', handleSubmit);
  }
  
  function initCharCounters() {
    const descCount = document.getElementById('cons-description-count');
    const notesCount = document.getElementById('cons-notes-count');
    
    if (descriptionField && descCount) {
      descriptionField.addEventListener('input', () => {
        updateCharCount(descriptionField, descCount, CONFIG.maxDescriptionLength);
      });
    }
    
    if (notesField && notesCount) {
      notesField.addEventListener('input', () => {
        updateCharCount(notesField, notesCount, CONFIG.maxNotesLength);
      });
    }
  }
  
  function updateCharCount(field, counterEl, max) {
    const count = field.value.length;
    counterEl.textContent = `${count} / ${max}`;
    
    if (count > max * 0.9) {
      counterEl.style.color = '#C6A56A';
    } else {
      counterEl.style.color = '';
    }
  }
  
  function updateServiceDescription() {
    const descEl = document.getElementById('cons-service-desc');
    const selected = serviceField.value;
    
    if (descEl) {
      const desc = isFa ? (FA_SERVICE_DESCRIPTIONS[selected] || '') : (isNl ? (NL_SERVICE_DESCRIPTIONS[selected] || '') : (serviceDescriptions[selected] || ''));
      if (selected && desc) {
        descEl.textContent = desc;
        descEl.style.display = 'block';
      } else {
        descEl.textContent = '';
        descEl.style.display = 'none';
      }
    }
  }
  
  function validateField(field) {
    const value = field.value.trim();
    const fieldId = field.id;
    const errorEl = document.getElementById(`${fieldId}-error`);
    
    clearError(errorEl);
    field.classList.remove('has-error');
    
    // Name
    if (field === nameField) {
      if (!value) {
        return setError(field, errorEl, MSG.nameRequired);
      }
      if (value.length < 2) {
        return setError(field, errorEl, MSG.nameMin);
      }
    }
    
    // Phone
    if (field === phoneField) {
      if (!value) {
        return setError(field, errorEl, MSG.phoneRequired);
      }
      const phoneRegex = /^[\d\s\+\-\(\)]{7,20}$/;
      if (!phoneRegex.test(value)) {
        return setError(field, errorEl, MSG.phoneInvalid);
      }
    }
    
    // Email
    if (field === emailField) {
      if (!value) {
        return setError(field, errorEl, MSG.emailRequired);
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        return setError(field, errorEl, MSG.emailInvalid);
      }
    }
    
    // Service
    if (field === serviceField) {
      if (!value) {
        return setError(field, errorEl, MSG.serviceRequired);
      }
    }
    
    // Description
    if (field === descriptionField) {
      if (!value) {
        return setError(field, errorEl, MSG.descRequired);
      }
      if (value.length < 10) {
        return setError(field, errorEl, MSG.descMin);
      }
    }
    
    return true;
  }
  
  function setError(field, errorEl, message) {
    if (errorEl) {
      errorEl.textContent = message;
    }
    field.classList.add('has-error');
    return false;
  }
  
  function clearError(errorEl) {
    if (errorEl) {
      errorEl.textContent = '';
    }
  }
  
  function validateAllFields() {
    const fields = [nameField, phoneField, emailField, serviceField, descriptionField];
    let isValid = true;
    let firstInvalid = null;
    
    fields.forEach(field => {
      if (!validateField(field)) {
        isValid = false;
        if (!firstInvalid) firstInvalid = field;
      }
    });
    
    // Turnstile
    if (isRealTurnstileKey(CONFIG.turnstileSiteKey)) {
      const turnstileError = document.getElementById('turnstile-error');
      if (!turnstileToken) {
        setError(document.getElementById('turnstile-widget'), turnstileError, MSG.captchaRequired);
        isValid = false;
      }
    } else {
      turnstileToken = 'dev-token';
    }
    
    if (!isValid && firstInvalid) {
      firstInvalid.focus();
    }
    
    return isValid;
  }
  
  async function handleSubmit(e) {
    e.preventDefault();
    if (isSubmitting) return;
    
    // Hide previous errors
    hideFormError();
    
    // Validate
    if (!validateAllFields()) {
      showFormError(MSG.formErrorGeneral);
      return;
    }
    
    // Check honeypot
    if (websiteField && websiteField.value) {
      console.warn('[FORM] Bot detected (honeypot)');
      // Silent fail for bots
      setTimeout(showSuccess, 1000);
      return;
    }
    
    // Prepare data
    const formData = {
      name: nameField.value.trim(),
      phone: phoneField.value.trim(),
      email: emailField.value.trim(),
      service: serviceField.value,
      contactMethod: contactMethodField.value || undefined,
      projectDescription: descriptionField.value.trim(),
      budget: budgetField.value || undefined,
      timing: timingField.value || undefined,
      notes: notesField.value.trim() || undefined,
      turnstileToken: turnstileToken,
      source: CONFIG.source
    };
    
    // Submit
    setSubmitting(true);
    
    try {
      const response = await fetch(CONFIG.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        showSuccess();
      } else {
        // Server returned error
        const defaultErr = MSG.serverErrorDefault;
        const errorMsg = data.error || defaultErr;
        showFormError(errorMsg);
        
        // Reset Turnstile
        if (window.turnstile && turnstileWidget) {
          window.turnstile.reset(turnstileWidget);
          turnstileToken = null;
        }
      }
    } catch (error) {
      console.error('[FORM] Submit error:', error);
      showFormError(MSG.networkError);
      
      // Reset Turnstile
      if (window.turnstile && turnstileWidget) {
        window.turnstile.reset(turnstileWidget);
        turnstileToken = null;
      }
    } finally {
      setSubmitting(false);
    }
  }
  
  function setSubmitting(submitting) {
    isSubmitting = submitting;
    submitBtn.disabled = submitting;
    
    const btnText = submitBtn.querySelector('.btn-submit__text');
    const btnLoading = submitBtn.querySelector('.btn-submit__loading');
    const btnArrow = submitBtn.querySelector('.btn-arrow');
    
    if (submitting) {
      btnText.hidden = true;
      btnLoading.hidden = false;
      btnArrow.style.opacity = '0';
    } else {
      btnText.hidden = false;
      btnLoading.hidden = true;
      btnArrow.style.opacity = '1';
    }
  }
  
  function showFormError(message) {
    formErrorText.textContent = message;
    formError.hidden = false;
    formError.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  
  function hideFormError() {
    formError.hidden = true;
  }
  
  function showSuccess() {
    formContainer.hidden = true;
    successContainer.hidden = false;
    successContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  
  // Initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  
})();
