import React, { useState } from "react";
import {
  TextField,
  Button,
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  CircularProgress
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { keyframes } from "@emotion/react";
import API from "../services/api";
import BackgroundAnimation from "./backgroundanimation";

const gradientShift = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;


const float = keyframes`
  0% { transform: translateY(0px); }
  50% { transform: translateY(-25px); }
  100% { transform: translateY(0px); }
`;

function Login() {
  const [form, setForm] = useState({ UserName: "", Password: "" });
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setLoading(true);
    try {
      const res = await API.post("/login", form);
      const token = res.data.data.token;
      localStorage.setItem("token", token);
      navigate("/dashboard");
    } catch {
      alert("Invalid login");
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setLoading(true);
    try {
      const res = await API.post("/register", null, {
        params: {
          userName: form.UserName,
          password: form.Password
        }
      });
      alert(res.data.message || "Registration successful! Please sign in.");
      setIsRegistering(false);
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    if (isRegistering) {
      handleRegister();
    } else {
      handleLogin();
    }
  };

  return (
    <Box
      sx={{
        height: "100vh",
        overflow: "hidden",
        position: "relative",
        background: "linear-gradient(-45deg, #0f172a, #1e293b, #312e81, #1e40af)",
        backgroundSize: "400% 400%",
        animation: `${gradientShift} 15s ease infinite`
      }}
    >
      <BackgroundAnimation />

      <Box
        sx={{
          position: "absolute",
          top: "10%",
          left: "15%",
          width: "300px",
          height: "300px",
          background: "rgba(255,255,255,0.1)",
          borderRadius: "50%",
          filter: "blur(60px)",
          animation: `${float} 6s ease-in-out infinite`
        }}
      />

      <Box
        sx={{
          position: "absolute",
          bottom: "10%",
          right: "15%",
          width: "350px",
          height: "350px",
          background: "rgba(255,255,255,0.15)",
          borderRadius: "50%",
          filter: "blur(80px)",
          animation: `${float} 8s ease-in-out infinite`
        }}
      />

      <Container
        maxWidth="xs"
        sx={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          zIndex: 2
        }}
      >
        <Card
          sx={{
            width: "100%",
            borderRadius: 4,
            boxShadow: "0 10px 40px rgba(0,0,0,0.5)"
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Typography
              variant="h4"
              fontWeight="bold"
              align="center"
              gutterBottom
            >
              {isRegistering ? "Create Account" : "Cloud Manager"}
            </Typography>

            <Typography
              variant="body2"
              align="center"
              color="text.secondary"
              mb={3}
            >
              {isRegistering ? "Sign up to start saving your files" : "Securely access your files anytime"}
            </Typography>

            <TextField
              fullWidth
              label="Username"
              margin="normal"
              onChange={(e) =>
                setForm({ ...form, UserName: e.target.value })
              }
            />

            <TextField
              fullWidth
              type="password"
              label="Password"
              margin="normal"
              onChange={(e) =>
                setForm({ ...form, Password: e.target.value })
              }
            />

            <Button
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
              sx={{
                mt: 3,
                borderRadius: 2,
                py: 1.2,
                fontWeight: "bold"
              }}
              onClick={handleSubmit}
            >
              {loading 
                ? (isRegistering ? "Registering..." : "Signing In...") 
                : (isRegistering ? "Register" : "Sign In")}
            </Button>

            <Box mt={2} textAlign="center">
              <Button 
                variant="text" 
                onClick={() => setIsRegistering(!isRegistering)}
                disabled={loading}
                sx={{ textTransform: "none", fontWeight: "medium", color: "text.secondary" }}
              >
                {isRegistering 
                  ? "Already have an account? Sign in" 
                  : "Don't have an account? Register"}
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}

export default Login;