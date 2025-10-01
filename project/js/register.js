$(document).ready(function() {
    $('#registerForm').on('submit', function(e) {
        e.preventDefault();
        
        const password = $('#password').val();
        const confirmPassword = $('#confirm_password').val();
        
        if (password !== confirmPassword) {
            showMessage('Passwords do not match!', 'danger');
            return;
        }
        
        const formData = {
            username: $('#username').val(),
            email: $('#email').val(),
            password: password
        };
        
        $.ajax({
            url: 'php/register.php',
            type: 'POST',
            data: formData,
            dataType: 'json',
            success: function(response) {
                if (response.success) {
                    showMessage('Registration successful! Redirecting to login...', 'success');
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 2000);
                } else {
                    showMessage(response.message, 'danger');
                }
            },
            error: function() {
                showMessage('An error occurred during registration.', 'danger');
            }
        });
    });
    
    function showMessage(message, type) {
        const messageDiv = $('#message');
        messageDiv.html(`<div class="alert alert-${type}">${message}</div>`);
        setTimeout(() => {
            messageDiv.empty();
        }, 5000);
    }
});