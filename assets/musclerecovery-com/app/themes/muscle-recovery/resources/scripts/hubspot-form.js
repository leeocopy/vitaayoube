/**
 * HubSpot Contact Form Handler
 */
(function($) {
    'use strict';

    class HubSpotContactForm {
        constructor() {
            this.form = $('#hubspot-contact-form');
            this.submitButton = $('#hubspot-form-submit');
            this.messagesContainer = $('#form-messages');
            this.turnstileWidget = null;
            
            this.init();
        }

        init() {
            if (this.form.length === 0) {
                return;
            }

            this.bindEvents();
            this.initTurnstile();
        }

        bindEvents() {
            this.form.on('submit', (e) => this.handleSubmit(e));
            
            // Real-time validation
            this.form.find('input[required]').on('blur', (e) => this.validateField(e.target));
            this.form.find('input[required]').on('input', (e) => this.clearFieldError(e.target));
            this.form.find('input[type="checkbox"][required]').on('change', (e) => this.validateCheckbox(e.target));
        }

        initTurnstile() {
            if (typeof window.turnstile !== 'undefined' && hubspotForm.turnstileSiteKey) {
                const turnstileContainer = this.form.find('.cf-turnstile');
                if (turnstileContainer.length > 0) {
                    this.turnstileWidget = window.turnstile.render(turnstileContainer[0], {
                        sitekey: hubspotForm.turnstileSiteKey,
                        callback: (token) => this.onTurnstileSuccess(token),
                        'error-callback': () => this.onTurnstileError(),
                        'expired-callback': () => this.onTurnstileExpired(),
                    });
                }
            }
        }

        onTurnstileSuccess(token) {
            this.form.find('.cf-turnstile').next('.error-message').attr('data-ui-state', 'hidden');
        }

        onTurnstileError() {
            this.showFieldError(this.form.find('.cf-turnstile'), 'Security verification failed. Please try again.');
        }

        onTurnstileExpired() {
            this.showFieldError(this.form.find('.cf-turnstile'), 'Security verification expired. Please try again.');
        }

        async handleSubmit(e) {
            e.preventDefault();
            
            if (this.submitButton.prop('disabled')) {
                return;
            }

            this.clearAllErrors();
            
            if (!this.validateForm()) {
                return;
            }

            this.setLoadingState(true);
            
            try {
                const formData = this.getFormData();
                const response = await this.submitForm(formData);
                
                if (response.success) {
                    this.showSuccessMessage(response.data.message);
                    this.resetFormKeepMessages();
                } else {
                    this.showErrorMessage(response.data.message);
                }
            } catch (error) {
                console.error('Form submission error:', error);
                this.showErrorMessage('An unexpected error occurred. Please try again.');
            } finally {
                this.setLoadingState(false);
            }
        }

        validateForm() {
            let isValid = true;
            
            // Validate required text fields
            this.form.find('input[required]:not([type="checkbox"])').each((index, field) => {
                if (!this.validateField(field)) {
                    isValid = false;
                }
            });

            // Validate required checkboxes
            this.form.find('input[type="checkbox"][required]').each((index, field) => {
                if (!this.validateCheckbox(field)) {
                    isValid = false;
                }
            });

            // Validate Turnstile if enabled
            if (hubspotForm.turnstileSiteKey) {
                const turnstileResponse = this.getTurnstileResponse();
                if (!turnstileResponse) {
                    this.showFieldError(this.form.find('.cf-turnstile'), 'Please complete the security verification.');
                    isValid = false;
                }
            }

            return isValid;
        }

        validateField(field) {
            const $field = $(field);
            const value = $field.val().trim();
            const fieldName = $field.attr('name');
            
            if (!value) {
                this.showFieldError($field, `${this.getFieldLabel($field)} is required.`);
                return false;
            }

            if (fieldName === 'email' && !this.isValidEmail(value)) {
                this.showFieldError($field, 'Please enter a valid email address.');
                return false;
            }

            if (fieldName === 'phone' && !this.isValidPhone(value)) {
                this.showFieldError($field, 'Please enter a valid phone number.');
                return false;
            }

            return true;
        }

        validateCheckbox(field) {
            const $field = $(field);
            const fieldName = $field.attr('name');
            
            if (!$field.is(':checked')) {
                let message = 'This field is required.';
                if (fieldName === 'terms_consent') {
                    message = 'You must accept the Terms and Conditions and Privacy Policy to continue.';
                } else if (fieldName === 'communications_consent') {
                    message = 'You must agree to receive communications to continue.';
                }
                this.showCheckboxError($field, message);
                return false;
            }

            this.clearCheckboxError($field);
            return true;
        }

        showCheckboxError($field, message) {
            const $container = $field.closest('.consent-checkbox-container');
            const $errorContainer = $container.find('.error-message');
            $errorContainer.find('.error-text').text(message);
            $errorContainer.attr('data-ui-state', 'visible');
        }

        clearCheckboxError($field) {
            const $container = $field.closest('.consent-checkbox-container');
            const $errorContainer = $container.find('.error-message');
            $errorContainer.attr('data-ui-state', 'hidden');
        }

        isValidEmail(email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(email);
        }

        isValidPhone(phone) {
            const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
            return phoneRegex.test(phone);
        }

        showFieldError($field, message) {
            $field.addClass('border-accent focus:border-accent focus:ring-accent');
            const $errorContainer = $field.closest('.form-group').find('.error-message');
            $errorContainer.find('.error-text').text(message);
            $errorContainer.attr('data-ui-state', 'visible');
        }

        clearFieldError(field) {
            const $field = $(field);
            $field.removeClass('border-accent focus:border-accent focus:ring-accent');
            $field.closest('.form-group').find('.error-message').attr('data-ui-state', 'hidden');
        }

        clearAllErrors() {
            this.form.find('.error-message').attr('data-ui-state', 'hidden');
            this.form.find('input').removeClass('border-accent focus:border-accent focus:ring-accent');
            this.messagesContainer.attr('data-ui-state', 'hidden');
            this.messagesContainer.find('.success-message, .form-error-message').attr('data-ui-state', 'hidden');
        }

        getFieldLabel($field) {
            const label = $field.closest('.form-group').find('label').text();
            return label.replace('*', '').trim();
        }

        getFormData() {
            const formData = new FormData(this.form[0]);
            
            // Add Turnstile token if available
            if (hubspotForm.turnstileSiteKey) {
                const turnstileResponse = this.getTurnstileResponse();
                if (turnstileResponse) {
                    formData.append('turnstile_token', turnstileResponse);
                }
            }

            return formData;
        }

        getTurnstileResponse() {
            if (this.turnstileWidget !== null && typeof window.turnstile !== 'undefined') {
                return window.turnstile.getResponse(this.turnstileWidget);
            }
            return null;
        }

        async submitForm(formData) {
            const response = await fetch(hubspotForm.ajaxUrl, {
                method: 'POST',
                body: formData,
                credentials: 'same-origin'
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            return await response.json();
        }

        setLoadingState(isLoading) {
            this.submitButton.prop('disabled', isLoading);
            
            if (isLoading) {
                this.submitButton.find('.submit-text').addClass('hidden');
                this.submitButton.find('.loading-text').removeClass('hidden');
            } else {
                this.submitButton.find('.submit-text').removeClass('hidden');
                this.submitButton.find('.loading-text').addClass('hidden');
            }
        }

        showSuccessMessage(message) {
            this.messagesContainer.attr('data-ui-state', 'visible');
            this.messagesContainer.find('.success-message .success-text').text(message);
            this.messagesContainer.find('.success-message').attr('data-ui-state', 'visible');
            this.messagesContainer.find('.form-error-message').attr('data-ui-state', 'hidden');
            
            // Scroll to message
            this.messagesContainer[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        showErrorMessage(message) {
            this.messagesContainer.attr('data-ui-state', 'visible');
            this.messagesContainer.find('.form-error-message .error-text').text(message);
            this.messagesContainer.find('.form-error-message').attr('data-ui-state', 'visible');
            this.messagesContainer.find('.success-message').attr('data-ui-state', 'hidden');
            
            // Scroll to message
            this.messagesContainer[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        resetForm() {
            this.form[0].reset();
            this.clearAllErrors();
            
            // Reset Turnstile if enabled
            if (this.turnstileWidget !== null && typeof window.turnstile !== 'undefined') {
                window.turnstile.reset(this.turnstileWidget);
            }
        }

        resetFormKeepMessages() {
            this.form[0].reset();
            this.clearFieldErrors();
            
            // Reset Turnstile if enabled
            if (this.turnstileWidget !== null && typeof window.turnstile !== 'undefined') {
                window.turnstile.reset(this.turnstileWidget);
            }
        }

        clearFieldErrors() {
            this.form.find('.error-message').attr('data-ui-state', 'hidden');
            this.form.find('input').removeClass('border-accent focus:border-accent focus:ring-accent');
        }
    }

    // Initialize when DOM is ready
    $(document).ready(function() {
        new HubSpotContactForm();
    });

})(jQuery);