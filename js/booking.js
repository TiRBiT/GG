class BookingWizard {
    constructor() {
        this.currentStep = 1;
        this.totalSteps = 4;
        this.bookingData = {
            service: null,
            date: null,
            time: null,
            personalInfo: {},
            price: 0
        };
        
        this.currentMonth = new Date().getMonth();
        this.currentYear = new Date().getFullYear();
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.renderCalendar();
        this.generateTimeSlots();
    }
    
    bindEvents() {
        document.querySelectorAll('.next-step').forEach(button => {
            button.addEventListener('click', () => this.nextStep());
        });
         
        document.querySelectorAll('.prev-step').forEach(button => {
            button.addEventListener('click', () => this.prevStep());
        });
        
        document.querySelectorAll('input[name="service"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.bookingData.service = e.target.value;
                this.bookingData.price = parseInt(e.target.dataset.price);
            });
        });
        
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('time-slot') && 
                !e.target.classList.contains('unavailable')) {
                this.selectTimeSlot(e.target);
            }
        });
         
        const prevMonthBtn = document.querySelector('.prev-month');
        const nextMonthBtn = document.querySelector('.next-month');
        
        if (prevMonthBtn) {
            prevMonthBtn.addEventListener('click', () => {
                this.navigateMonth(-1);
            });
        }
        
        if (nextMonthBtn) {
            nextMonthBtn.addEventListener('click', () => {
                this.navigateMonth(1);
            });
        }
        
        const bookingForm = document.getElementById('booking-form');
        if (bookingForm) {
            bookingForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitBooking();
            });
        }
    }
    
    nextStep() {
        if (!this.validateStep(this.currentStep)) {
            return;
        }
        
        if (this.currentStep < this.totalSteps) {
            this.hideStep(this.currentStep);
            this.currentStep++;
            this.showStep(this.currentStep);
            this.updateProgress();
            
            
            if (this.currentStep === 4) {
                this.updateConfirmationDetails();
            }
        }
    }
    
    prevStep() {
        if (this.currentStep > 1) {
            this.hideStep(this.currentStep);
            this.currentStep--;
            this.showStep(this.currentStep);
            this.updateProgress();
        }
    }
    
    validateStep(step) {
        switch(step) {
            case 1:
                if (!this.bookingData.service) {
                    this.showNotification('Пожалуйста, выберите тип съемки', 'error');
                    return false;
                }
                return true;
                
            case 2:
                if (!this.bookingData.date || !this.bookingData.time) {
                    this.showNotification('Пожалуйста, выберите дату и время', 'error');
                    return false;
                }
                return true;
                
            case 3:
                const name = document.getElementById('name');
                const email = document.getElementById('email');
                const phone = document.getElementById('phone');
                
                if (!name || !email || !phone) {
                    console.error('Form fields not found');
                    return false;
                }
                
                const nameValue = name.value.trim();
                const emailValue = email.value.trim();
                const phoneValue = phone.value.trim();
                
                let isValid = true;
                
                
                if (!nameValue) {
                    this.showFieldError('name', 'Введите ваше имя');
                    isValid = false;
                } else {
                    this.clearFieldError('name');
                }
                
                
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailValue) {
                    this.showFieldError('email', 'Введите ваш email');
                    isValid = false;
                } else if (!emailRegex.test(emailValue)) {
                    this.showFieldError('email', 'Введите корректный email');
                    isValid = false;
                } else {
                    this.clearFieldError('email');
                }
                
                
                const phoneRegex = /^[\+]?[7-8]?[0-9\s\-\+\(\)]{10,}$/;
                if (!phoneValue) {
                    this.showFieldError('phone', 'Введите ваш телефон');
                    isValid = false;
                } else if (!phoneRegex.test(phoneValue.replace(/\s/g, ''))) {
                    this.showFieldError('phone', 'Введите корректный телефон');
                    isValid = false;
                } else {
                    this.clearFieldError('phone');
                }
                
                if (isValid) {
                    this.bookingData.personalInfo = { 
                        name: nameValue, 
                        email: emailValue, 
                        phone: phoneValue 
                    };
                    const messageField = document.getElementById('message');
                    if (messageField) {
                        this.bookingData.personalInfo.message = messageField.value;
                    }
                }
                
                return isValid;
                
            default:
                return true;
        }
    }
    
    showFieldError(fieldName, message) {
        const field = document.getElementById(fieldName);
        if (!field) return;
        
        const errorElement = field.parentNode.querySelector('.error-message');
        field.style.borderColor = '#e74c3c';
        if (errorElement) {
            errorElement.textContent = message;
        }
    }
    
    clearFieldError(fieldName) {
        const field = document.getElementById(fieldName);
        if (!field) return;
        
        const errorElement = field.parentNode.querySelector('.error-message');
        field.style.borderColor = '#eee';
        if (errorElement) {
            errorElement.textContent = '';
        }
    }
    
    hideStep(step) {
        const stepElement = document.querySelector(`.form-step[data-step="${step}"]`);
        if (stepElement) {
            stepElement.classList.remove('active');
        }
    }
    
    showStep(step) {
        const stepElement = document.querySelector(`.form-step[data-step="${step}"]`);
        if (stepElement) {
            stepElement.classList.add('active');
        }
    }
    
    updateProgress() {
        document.querySelectorAll('.progress-step').forEach((step) => {
            const stepNumber = parseInt(step.dataset.step);
            if (stepNumber <= this.currentStep) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });
    }
    
    renderCalendar() {
        const calendar = document.getElementById('calendar');
        if (!calendar) return;
        
        const monthNames = [
            'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
            'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
        ];
        
        const currentMonthElement = document.getElementById('current-month');
        if (currentMonthElement) {
            currentMonthElement.textContent = 
                `${monthNames[this.currentMonth]} ${this.currentYear}`;
        }
        
        const firstDay = new Date(this.currentYear, this.currentMonth, 1);
        const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
        const daysInMonth = lastDay.getDate();
        
        let calendarHTML = '';
        
        const dayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
        dayNames.forEach(day => {
            calendarHTML += `<div class="calendar-day header">${day}</div>`;
        });
        
        let firstDayOfWeek = firstDay.getDay();
        if (firstDayOfWeek === 0) firstDayOfWeek = 7; 
        
        for (let i = 1; i < firstDayOfWeek; i++) {
            calendarHTML += `<div class="calendar-day other-month"></div>`;
        }
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(this.currentYear, this.currentMonth, day);
            const isAvailable = this.isDateAvailable(date);
            const isSelected = this.bookingData.date && 
                              this.bookingData.date.toDateString() === date.toDateString();
            const isToday = date.toDateString() === today.toDateString();
            
            let classes = 'calendar-day';
            if (!isAvailable) classes += ' unavailable';
            if (isSelected) classes += ' selected';
            if (isToday) classes += ' today';
            
            calendarHTML += `
                <div class="${classes}" data-date="${date.toISOString()}">
                    ${day}
                </div>
            `;
        }
        
        calendar.innerHTML = calendarHTML;
        
        calendar.addEventListener('click', (e) => {
            if (e.target.classList.contains('calendar-day') && 
                !e.target.classList.contains('unavailable') &&
                !e.target.classList.contains('other-month') &&
                !e.target.classList.contains('header')) {
                
                const selectedDate = new Date(e.target.dataset.date);
                this.selectDate(selectedDate);
                
                calendar.querySelectorAll('.calendar-day').forEach(day => {
                    day.classList.remove('selected');
                });
                e.target.classList.add('selected');
            }
        });
    }
    
    navigateMonth(direction) {
        this.currentMonth += direction;
        
        if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        } else if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        }
        
        this.renderCalendar();
        this.generateTimeSlots();
    }
    
    selectDate(date) {
        this.bookingData.date = date;
        this.generateTimeSlots();
        
        this.updateSelectedTimeDisplay();
    }
    
    selectTimeSlot(slot) {
        document.querySelectorAll('.time-slot').forEach(s => {
            s.classList.remove('selected');
        });
        slot.classList.add('selected');
        this.bookingData.time = slot.dataset.time;
        
        this.updateSelectedTimeDisplay();
    }
    
    updateSelectedTimeDisplay() {
        const selectedTimeElement = document.getElementById('selected-time');
        if (selectedTimeElement && this.bookingData.date && this.bookingData.time) {
            const dateStr = this.formatDate(this.bookingData.date);
            selectedTimeElement.textContent = `${dateStr}, ${this.bookingData.time}`;
        } else if (selectedTimeElement && this.bookingData.date) {
            const dateStr = this.formatDate(this.bookingData.date);
            selectedTimeElement.textContent = `${dateStr} (выберите время)`;
        } else if (selectedTimeElement) {
            selectedTimeElement.textContent = 'Выберите дату и время';
        }
    }
    
    formatDate(date) {
        if (!date) return '';
        return date.toLocaleDateString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    }
    
    generateTimeSlots() {
        const slotsContainer = document.getElementById('time-slots');
        if (!slotsContainer) return;
        
        const timeSlots = [];
        
        for (let hour = 9; hour <= 21; hour++) {
            const time = `${hour.toString().padStart(2, '0')}:00`;
            const isAvailable = this.isTimeAvailable(time);
            
            const slot = document.createElement('div');
            slot.className = `time-slot ${isAvailable ? '' : 'unavailable'}`;
            slot.textContent = time;
            slot.dataset.time = time;
            
            if (isAvailable) {
                slot.addEventListener('click', () => this.selectTimeSlot(slot));
            }
            
            timeSlots.push(slot);
        }
        
        slotsContainer.innerHTML = '';
        timeSlots.forEach(slot => slotsContainer.appendChild(slot));
        
        if (this.bookingData.time) {
            this.bookingData.time = null;
            this.updateSelectedTimeDisplay();
        }
    }
    
    isDateAvailable(date) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (date < today) return false;
        
        const day = date.getDay();
        if (day === 0 || day === 6) { 
            return Math.random() > 0.5; 
        }
        
        return Math.random() > 0.2; 
    }
    
    isTimeAvailable(time) {
        return Math.random() > 0.3; 
    }
    
    updateConfirmationDetails() {
        const serviceNames = {
            'portrait': 'Портретная съемка',
            'wedding': 'Свадебная съемка',
            'commercial': 'Коммерческая съемка',
            'family': 'Семейная фотосессия'
        };
        
        const confirmService = document.getElementById('confirm-service');
        const confirmDate = document.getElementById('confirm-date');
        const confirmTime = document.getElementById('confirm-time');
        const confirmName = document.getElementById('confirm-name');
        const confirmEmail = document.getElementById('confirm-email');
        const confirmPhone = document.getElementById('confirm-phone');
        const confirmPrice = document.getElementById('confirm-price');
        
        if (confirmService) {
            confirmService.textContent = 
                serviceNames[this.bookingData.service] || this.bookingData.service;
        }
        
        if (confirmDate) {
            confirmDate.textContent = 
                this.bookingData.date ? this.formatDate(this.bookingData.date) : '-';
        }
        
        if (confirmTime) {
            confirmTime.textContent = this.bookingData.time || '-';
        }
        
        if (confirmName) {
            confirmName.textContent = this.bookingData.personalInfo.name || '-';
        }
        
        if (confirmEmail) {
            confirmEmail.textContent = this.bookingData.personalInfo.email || '-';
        }
        
        if (confirmPhone) {
            confirmPhone.textContent = this.bookingData.personalInfo.phone || '-';
        }
        
        if (confirmPrice) {
            const priceFormatted = this.bookingData.price.toLocaleString('ru-RU') + ' сом';
            confirmPrice.textContent = priceFormatted;
        }
    }
    
    async submitBooking() {
        const submitButton = document.querySelector('.submit-booking');
        if (!submitButton) return;
        
        const originalText = submitButton.textContent;
        
        submitButton.textContent = 'Бронирование...';
        submitButton.disabled = true;
        
        try {
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            const bookingRef = 'BK' + Date.now().toString().slice(-6);
            
            this.showNotification(
                `Бронирование успешно создано! Номер брони: ${bookingRef}. Мы отправили подтверждение на ваш email.`,
                'success'
            );
            
            this.resetForm();
            
        } catch (error) {
            this.showNotification('Ошибка при бронировании. Попробуйте еще раз.', 'error');
        } finally {
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        }
    }
    
    resetForm() {
        this.hideStep(this.currentStep);
        this.currentStep = 1;
        this.showStep(this.currentStep);
        this.updateProgress();
        
        this.bookingData = {
            service: null,
            date: null,
            time: null,
            personalInfo: {},
            price: 0
        };
        
        const bookingForm = document.getElementById('booking-form');
        if (bookingForm) {
            bookingForm.reset();
        }
        
        document.querySelectorAll('input[name="service"]').forEach(radio => {
            radio.checked = false;
        });
        
        this.renderCalendar();
        this.generateTimeSlots();
        
        this.updateSelectedTimeDisplay();
    }
    
    showNotification(message, type = 'info') {
        if (typeof showNotification === 'function') {
            showNotification(message, type);
        } else {
            alert(message);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new BookingWizard();
    
    console.log('Booking wizard initialized');
    console.log('Calendar element:', document.getElementById('calendar'));
    console.log('Current month element:', document.getElementById('current-month'));
});