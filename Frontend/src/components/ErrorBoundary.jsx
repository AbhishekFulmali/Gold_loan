
import React from "react";
import { Box, Button, Typography, Paper } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("🔥 Error Boundary Caught:", error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            minHeight: "80vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            px: 2,
          }}
        >
          <Paper
            elevation={6}
            sx={{
              maxWidth: 500,
              p: 4,
              textAlign: "center",
              borderRadius: 3,
              bgcolor: "#fff",
            }}
          >
            <img
              src="https://cdn-icons-png.flaticon.com/512/564/564619.png"
              alt="error"
              width="90"
              style={{ marginBottom: 18, opacity: 0.8 }}
            />

            <Typography variant="h5" fontWeight="bold" gutterBottom>
              Something went wrong
            </Typography>

            <Typography variant="body1" color="text.secondary" mb={3}>
              A part of the application failed to load.
              <br />
              The rest of the app is safe and working.
            </Typography>

            <Button
              variant="contained"
              size="large"
              onClick={this.handleReload}
              startIcon={<RefreshIcon />}
            >
              Reload Page
            </Button>
          </Paper>
        </Box>
      );
    }

    return this.props.children;
  }
}






// import React from "react";

// export default class ErrorBoundary extends React.Component {
//   constructor(props) {
//     super(props);
//     this.state = { hasError: false };
//   }

//   static getDerivedStateFromError() {
//     return { hasError: true };
//   }

//   componentDidCatch(error, info) {
//     console.error("Error Boundary Caught:", error, info);
//   }

//   render() {
//     if (this.state.hasError) {
//       return (
//         <div style={{ padding: 30, textAlign: "center", color: "red" }}>
//           <h2>Something went wrong in this section.</h2>
//           <p>Please reload or try again later.</p>
//         </div>
//       );
//     }
//     return this.props.children;
//   }
// }
