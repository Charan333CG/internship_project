$(document).ready(function() {
    const sessionId = localStorage.getItem('user_session');
    const userId = localStorage.getItem('user_id');
    
    // Check if user is logged in
    if (!sessionId || !userId) {
        window.location.href = 'login.html';
        return;
    }
    
    // Load profile data
    loadProfileData();
    
    $('#profileForm').on('submit', function(e) {
        e.preventDefault();
        
        const formData = {
            session_id: sessionId,
            user_id: userId,
            age: $('#age').val(),
            dob: $('#dob').val(),
            contact: $('#contact').val(),
            address: $('#address').val()
        };
        
        $.ajax({
            url: 'php/profile.php',
            type: 'POST',
            data: formData,
            dataType: 'json',
            success: function(response) {
                if (response.success) {
                    showMessage('Profile updated successfully!', 'success');
                } else {
                    showMessage(response.message, 'danger');
                    if (response.redirect) {
                        window.location.href = 'login.html';
                    }
                }
            },
            error: function() {
                showMessage('An error occurred while updating profile.', 'danger');
            }
        });
    });
    
    $('#logoutBtn').on('click', function() {
        localStorage.removeItem('user_session');
        localStorage.removeItem('user_id');
        window.location.href = 'login.html';
    });
    
    function loadProfileData() {
        $.ajax({
            url: 'php/profile.php',
            type: 'GET',
            data: {
                session_id: sessionId,
                user_id: userId,
                action: 'get'
            },
            dataType: 'json',
            success: function(response) {
                if (response.success && response.profile) {
                    $('#age').val(response.profile.age || '');
                    $('#dob').val(response.profile.dob || '');
                    $('#contact').val(response.profile.contact || '');
                    $('#address').val(response.profile.address || '');
                } else if (response.redirect) {
                    window.location.href = 'login.html';
                }
            },
            error: function() {
                showMessage('Error loading profile data.', 'danger');
            }
        });
    }
    
    function showMessage(message, type) {
        const messageDiv = $('#message');
        messageDiv.html(`<div class="alert alert-${type}">${message}</div>`);
        setTimeout(() => {
            messageDiv.empty();
        }, 5000);
    }
});