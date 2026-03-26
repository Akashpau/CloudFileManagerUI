import { useState } from "react";
import { TextField, Button, Container, Typography, Box } from "@mui/material";
import API from "../services/api";

function Register() {
  const [form, setForm] = useState({ userName: "", password: "" });

  const handleSubmit = async () => {
    try {
      const res = await API.post("/login/register", null, {
        params: form
      });
      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.message);
    }
  };

  return (
    <Container maxWidth="sm">
      <Box mt={10}>
        <Typography variant="h4" gutterBottom>
          Register
        </Typography>

        <TextField
          fullWidth
          label="Username"
          margin="normal"
          onChange={(e) => setForm({ ...form, userName: e.target.value })}
        />

        <TextField
          fullWidth
          type="password"
          label="Password"
          margin="normal"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        <Button variant="contained" fullWidth onClick={handleSubmit}>
          Register
        </Button>
      </Box>
    </Container>
  );
}

export default Register;