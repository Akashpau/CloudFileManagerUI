import React, { useEffect, useState, useRef } from "react";
import API from "../services/api";
import {
  Container, Grid, Card, CardContent, CardActions, Typography,
  Button, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, Box, CircularProgress, CardMedia,
  AppBar, Toolbar
} from "@mui/material";
import {
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Share as ShareIcon,
  CloudUpload as CloudUploadIcon,
  ContentCopy as ContentCopyIcon,
  Logout as LogoutIcon,
  PlayCircleOutline as PlayCircleOutlineIcon
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import Link from '@mui/material/Link';
import Loader from "../components/Loader";

// Component to handle authenticated image fetching
const AuthenticatedImage = ({ fileId, fileName }) => {
  const [imgSrc, setImgSrc] = useState(null);
  const navigate = useNavigate();
  const isVideo = fileName && fileName.match(/\.(mp4|mkv|avi|mov|webm)$/i);

  useEffect(() => {
    if (isVideo) return; // Skip fetching the entire video blob just for a thumbnail

    let objectUrl = null;
    const fetchImage = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await API.get(`/files/view/${fileId}`, {
          headers: { Authorization: `Bearer ${token}` },
          responseType: "blob"
        });
        objectUrl = URL.createObjectURL(response.data);
        setImgSrc(objectUrl);
      } catch (err) {
        console.error("Failed to load image", err);
      }
    };
    fetchImage();

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [fileId, isVideo]);

  if (isVideo) {
    return (
      <Box sx={{ height: 150, display: 'flex', justifyContent: 'center', alignItems: 'center', bgcolor: 'rgba(0,0,0,0.2)' }}>
        <PlayCircleOutlineIcon sx={{ fontSize: 64, color: 'text.secondary', opacity: 0.5 }} />
      </Box>
    );
  }

  if (!imgSrc) {
    return (
      <Loader size={48} minHeight={150} />
    );
  }

  return (
    <CardMedia
      component="img"
      height="150"
      image={imgSrc}
      alt={fileName}
      sx={{ objectFit: "cover" }}
    />
  );
};

export default function Dashboard() {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();
  
  // Share Dialog state
  const [shareDialog, setShareDialog] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [shareDuration, setShareDuration] = useState(60);
  const [generatedLink, setGeneratedLink] = useState("");

  const fileInputRef = useRef(null);

  const fetchFiles = () => {
    const token = localStorage.getItem("token");
    API.get("/files/myfiles", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setFiles(res.data))
      .catch(err =>{ console.error("Error fetching files:", err);
if (err.response && err.response.status === 401) {
        // clear invalid token
        localStorage.removeItem("token");

        // redirect to login
        navigate("/");
      }


      } );
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("file", file);

    try {
      await API.post("/files/upload", formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data" 
        }
      });
      fetchFiles();
    } catch (err) {
      console.error("Upload error", err);
      alert("Failed to upload file");
    } finally {
      setUploading(false);
      event.target.value = null; // reset
    }
  };

  const handleDelete = async (fileName) => {
    if(!window.confirm("Are you sure you want to delete this file?")) return;
    try {
      const token = localStorage.getItem("token");
      await API.delete(`/files/${fileName}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchFiles();
    } catch (err) {
      console.error("Delete error", err);
      alert("Failed to delete file");
    }
  };

  const handleView = async (fileId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await API.get(`/files/view/${fileId}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob"
      });
      const objectUrl = URL.createObjectURL(response.data);
      window.open(objectUrl, "_blank");
    } catch (err) {
      console.error("View error", err);
      alert("Failed to view file");
    }
  };

  const handleShareClick = (file) => {
    setSelectedFile(file);
    setShareDialog(true);
    setGeneratedLink("");
    setShareDuration(60);
  };

  const handleGenerateLink = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await API.get(`/files/share/${selectedFile.fileId}?expirationMinutes=${shareDuration}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setGeneratedLink(res.data.link);
    } catch (err) {
      console.error("Share error", err);
      alert("Failed to generate link");
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedLink);
    alert("Copied to clipboard!");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <>
      <AppBar position="static" color="primary" elevation={2} sx={{ mb: 4 }}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
            Cloud Manager
          </Typography>
          <Button color="inherit" onClick={handleLogout} startIcon={<LogoutIcon />}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mb: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1">
          My Files
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={uploading ? <CircularProgress size={20} color="inherit" /> : <CloudUploadIcon />}
          onClick={() => fileInputRef.current.click()}
          disabled={uploading}
        >
          {uploading ? "Uploading..." : "Upload File"}
        </Button>
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: "none" }}
          onChange={handleUpload}
        />
      </Box>

      <Grid container spacing={3}>
        {files.map(file => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={file.fileId}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <AuthenticatedImage fileId={file.fileId} fileName={file.fileName} />
              
              <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                <Typography variant="body2" color="text.secondary" noWrap title={file.fileName}>
                  {file.fileName}
                </Typography>
              </CardContent>
              
              <CardActions disableSpacing sx={{ justifyContent: 'space-between' }}>
                <IconButton aria-label="view" onClick={() => handleView(file.fileId)} color="primary" title="View">
                  <VisibilityIcon />
                </IconButton>
                <IconButton aria-label="share" onClick={() => handleShareClick(file)} color="secondary" title="Share Link">
                  <ShareIcon />
                </IconButton>
                <IconButton aria-label="delete" onClick={() => handleDelete(file.fileName)} color="error" title="Delete">
                  <DeleteIcon />
                </IconButton>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Share Dialog */}
      <Dialog open={shareDialog} onClose={() => setShareDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Share File</DialogTitle>
        <DialogContent>
          <Typography variant="body2" mb={2} mt={1}>
            Generate a time-limited secure link to share <strong>{selectedFile?.fileName}</strong>.
          </Typography>
          <TextField
            label="Active Duration (Minutes)"
            type="number"
            fullWidth
            value={shareDuration}
            onChange={(e) => setShareDuration(e.target.value)}
            disabled={!!generatedLink}
          />

{generatedLink && (
  <Box
    mt={3}
    p={2}
    sx={{
      bgcolor: 'background.default',
      borderRadius: 1,
      display: 'flex',
      alignItems: 'center'
    }}
  >
    <Typography
      variant="caption"
      sx={{ wordBreak: 'break-all', flexGrow: 1 }}
    >
      <Link
        href={generatedLink}
        target="_blank"
        rel="noopener"
        underline="hover"
      >
        {generatedLink}
      </Link>
    </Typography>

    <IconButton onClick={copyToClipboard} size="small" sx={{ ml: 1 }}>
      <ContentCopyIcon />
    </IconButton>
  </Box>
)}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShareDialog(false)}>Close</Button>
          {!generatedLink && (
            <Button variant="contained" onClick={handleGenerateLink} color="primary">
              Generate Link
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Container>
    </>
  );
}