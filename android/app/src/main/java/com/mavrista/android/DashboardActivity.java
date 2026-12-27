package com.mavrista.android;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.Button;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;

public class DashboardActivity extends AppCompatActivity {

    private TextView tvWelcomeTitle;
    private TextView tvUserEmail, tvUserName, tvProfileStatus;
    private Button btnLogout;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_dashboard);

        // Bind Views
        tvWelcomeTitle = findViewById(R.id.tvWelcomeTitle);
        tvUserEmail = findViewById(R.id.tvUserEmail);
        tvUserName = findViewById(R.id.tvUserName);
        tvProfileStatus = findViewById(R.id.tvProfileStatus);
        btnLogout = findViewById(R.id.btnLogout);

        // Read session values from SharedPreferences
        SharedPreferences prefs = getSharedPreferences("MavristaPrefs", MODE_PRIVATE);
        String firstName = prefs.getString("firstName", "Student");
        String lastName = prefs.getString("lastName", "");
        String email = prefs.getString("email", "Not Found");
        boolean isProfileCompleted = prefs.getBoolean("profileCompleted", false);

        // Populate Views
        tvWelcomeTitle.setText("Welcome, " + firstName + "!");
        tvUserEmail.setText("Email: " + email);
        tvUserName.setText("Name: " + firstName + " " + lastName);
        tvProfileStatus.setText("Profile Completion: " + (isProfileCompleted ? "Completed" : "Incomplete"));

        // Logout listener
        btnLogout.setOnClickListener(v -> {
            // Clear SharedPreferences session
            SharedPreferences.Editor editor = prefs.edit();
            editor.clear();
            editor.apply();

            Toast.makeText(DashboardActivity.this, "Logged out successfully", Toast.LENGTH_SHORT).show();

            // Redirect back to MainActivity (Login)
            Intent intent = new Intent(DashboardActivity.this, MainActivity.class);
            startActivity(intent);
            finish();
        });
    }
}
