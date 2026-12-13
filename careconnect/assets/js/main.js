document.addEventListener('DOMContentLoaded', () => {
    const navToggle = document.querySelector('.nav-toggle');
    const navList = document.querySelector('.site-nav ul');

    if (navToggle && navList) {
        navToggle.addEventListener('click', () => {
            navList.classList.toggle('open');
        });
    }

    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', (event) => {
            const name = bookingForm.client_name.value.trim();
            const email = bookingForm.client_email.value.trim();
            const phone = bookingForm.client_phone.value.trim();
            const date = bookingForm.appointment_date.value;
            const time = bookingForm.appointment_time.value;
            const service = bookingForm.service_id.value;

            const errors = [];

            if (name.length < 3) {
                errors.push('Please enter your full name.');
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                errors.push('Please provide a valid email address.');
            }

            if (!/^[0-9\-\+\s]{7,15}$/.test(phone)) {
                errors.push('Please provide a valid phone number.');
            }

            if (!date) {
                errors.push('Pick a preferred date.');
            }

            if (!time) {
                errors.push('Pick a preferred time.');
            }

            if (!service) {
                errors.push('Select a service.');
            }

            if (errors.length) {
                event.preventDefault();
                alert(errors.join('\n'));
            }
        });
    }

    const serviceCards = document.querySelectorAll('[data-service-id]');
    const serviceSelect = document.getElementById('serviceSelect');

    serviceCards.forEach((card) => {
        card.addEventListener('click', () => {
            serviceCards.forEach((c) => c.classList.remove('selected'));
            card.classList.add('selected');
            const serviceId = card.getAttribute('data-service-id');
            if (serviceSelect) {
                serviceSelect.value = serviceId;
            }
        });
    });

    const staffFilter = document.getElementById('staffFilter');
    const appointmentRows = document.querySelectorAll('[data-staff]');

    if (staffFilter) {
        staffFilter.addEventListener('change', () => {
            const selectedStaff = staffFilter.value;
            appointmentRows.forEach((row) => {
                if (!selectedStaff || selectedStaff === row.getAttribute('data-staff')) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        });
    }
});


