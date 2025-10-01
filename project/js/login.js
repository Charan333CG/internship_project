$(document).ready(function() {
    $('#loginForm').on('submit', function(e) {
        e.preventDefault();
        
        const formData = {
            email: $('#email').val(),
            password: $('#password').val()
        };
        
        $.ajax({
            url: 'php/login.php',
            type: 'POST',
            data: formData,
            dataType: 'json',
            success: function(response) {
                if (response.success) {
                    // Store session in localStorage
                    localStorage.setItem('user_session', response.data.session_id);
                    localStorage.setItem('user_id', response.data.user_id);
                    
                    showMessage('Login successful! Redirecting to profile...', 'success');
                    setTimeout(() => {
                        window.location.href = 'profile.html';
                    }, 1000);
                } else {
                    showMessage(response.message, 'danger');
                }
            },
            error: function() {
                showMessage('An error occurred during login.', 'danger');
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