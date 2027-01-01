const ARNAUD_EMAIL = "sarmitecweb@gmail.com";
const ARNAUD_WHATSAPP = "963998495881";

const totalSteps = 5;
const form = document.getElementById('villaBriefForm');
const progressBar = document.getElementById('progressBar');
const otherRadio = document.getElementById('otherLocationRadio');
const otherBox = document.getElementById('otherLocationBox');
const customLocationInput = document.getElementById('customLocation');

document.querySelectorAll('input[name="location"]').forEach(radio => {
    radio.addEventListener('change', () => {
        if (otherRadio.checked) {
            otherBox.style.display = 'block';
            customLocationInput.focus();
        } else {
            otherBox.style.display = 'none';
            customLocationInput.value = '';
        }
    });
});

function updateProgress(step) {
    const percentage = (step / totalSteps) * 100;
    progressBar.style.width = `${percentage}%`;
}

function showStep(stepNumber) {
    const step = document.querySelector(`.step[data-step="${stepNumber}"]`);
    if (!step) {
        return;
    }
    document.querySelectorAll('.step').forEach(el => el.classList.remove('active'));
    step.classList.add('active');
    updateProgress(stepNumber);
}

function validateStep(step) {
    const errorEl = document.getElementById(`error-${step}`);
    errorEl.style.display = 'none';

    if (step === 1) {
        const selected = document.querySelector('input[name="location"]:checked');
        if (!selected || (selected.value === 'Other' && customLocationInput.value.trim().length < 2)) {
            errorEl.style.display = 'block';
            return false;
        }
    }

    if (step === 2 && !document.querySelector('input[name="property_status"]:checked')) {
        errorEl.style.display = 'block';
        return false;
    }

    if (step === 3 && !document.querySelector('input[name="scope_of_work"]:checked')) {
        errorEl.style.display = 'block';
        return false;
    }

    if (step === 4 && !document.querySelector('input[name="budget"]:checked')) {
        errorEl.style.display = 'block';
        return false;
    }

    return true;
}

function nextStep(currentStep) {
    if (validateStep(currentStep)) {
        showStep(currentStep + 1);
    }
}

function prevStep(currentStep) {
    showStep(currentStep - 1);
}

function sendBrief(channel) {
    if (document.getElementById('botcheck').checked) {
        return;
    }

    const error5 = document.getElementById('error-5');
    error5.style.display = 'none';

    let lastAction;
    try {
        lastAction = Number(localStorage.getItem('bci_last_brief'));
    } catch (error) {
        console.warn('Could not read the local submission cooldown.', error);
    }
    if (Number.isFinite(lastAction) && lastAction > 0 && Date.now() - lastAction < 30000) {
        error5.textContent = "Please wait 30 seconds before generating another brief.";
        error5.style.display = 'block';
        return;
    }

    const nameVal = document.getElementById('fullName').value.trim();
    const phoneVal = document.getElementById('whatsapp').value.trim();
    const emailVal = document.getElementById('email').value.trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\+?[0-9\s\-()]{8,20}$/;

    if (nameVal.length < 2 || !phoneRegex.test(phoneVal) || !emailRegex.test(emailVal)) {
        error5.textContent = "Please enter a valid full name, phone number with country code, and email.";
        error5.style.display = 'block';
        return;
    }

    let locationVal = document.querySelector('input[name="location"]:checked').value;
    if (locationVal === 'Other') {
        locationVal = `Other (${customLocationInput.value.trim()})`;
    }
    const statusVal = document.querySelector('input[name="property_status"]:checked').value;
    const scopeVal = document.querySelector('input[name="scope_of_work"]:checked').value;
    const budgetVal = document.querySelector('input[name="budget"]:checked').value;

    let deliveryUrl;
    let successMessage;
    let deliveryLinkText;
    let openInCurrentTab = false;
    if (channel === 'gmail') {
        const subject = encodeURIComponent(`Villa Project Brief — ${nameVal}`);
        const body = encodeURIComponent(
            `Hello Arnaud,\n\nHere are my project details for BCI:\n\n` +
            `• Location: ${locationVal}\n` +
            `• Current Status: ${statusVal}\n` +
            `• Scope of Work: ${scopeVal}\n` +
            `• Realistic Budget: ${budgetVal}\n\n` +
            `Contact Details:\n` +
            `• Name: ${nameVal}\n` +
            `• Phone / WhatsApp: ${phoneVal}\n` +
            `• Email: ${emailVal}\n\n` +
            `Looking forward to your assessment.`
        );
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
            || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

        if (isMobile) {
            deliveryUrl = `mailto:${ARNAUD_EMAIL}?subject=${subject}&body=${body}`;
            deliveryLinkText = "Open Email App";
            openInCurrentTab = true;
        } else {
            deliveryUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(ARNAUD_EMAIL)}&su=${subject}&body=${body}`;
            deliveryLinkText = "Open Gmail draft";
        }
        successMessage = "Review the email draft and press Send in your email app to submit your brief.";
    } else if (channel === 'whatsapp') {
        const waText =
            `*New Villa Project Brief — BCI*\n\n` +
            `*Name:* ${nameVal}\n` +
            `*Phone:* ${phoneVal}\n` +
            `*Email:* ${emailVal}\n\n` +
            `*1. Location:* ${locationVal}\n` +
            `*2. Status:* ${statusVal}\n` +
            `*3. Scope:* ${scopeVal}\n` +
            `*4. Budget:* ${budgetVal}`;
        deliveryUrl = `https://wa.me/${ARNAUD_WHATSAPP}?text=${encodeURIComponent(waText)}`;
        deliveryLinkText = "Open WhatsApp message";
        successMessage = "Review the WhatsApp message and press Send to submit your brief.";
    } else {
        error5.textContent = "Please choose Gmail or WhatsApp.";
        error5.style.display = 'block';
        return;
    }

    try {
        localStorage.setItem('bci_last_brief', Date.now().toString());
    } catch (error) {
        console.warn('Could not save the local submission cooldown.', error);
    }

    const deliveryLink = document.getElementById('deliveryLink');
    deliveryLink.href = deliveryUrl;
    deliveryLink.textContent = deliveryLinkText;
    document.getElementById('successMessage').textContent = successMessage;
    form.style.display = 'none';
    document.getElementById('progressWrapper').style.display = 'none';
    document.getElementById('successScreen').style.display = 'block';

    if (openInCurrentTab) {
        window.location.href = deliveryUrl;
    } else {
        window.open(deliveryUrl, '_blank', 'noopener,noreferrer');
    }
}
