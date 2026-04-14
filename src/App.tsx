import { Container, Typography } from "@mui/material";
import { Routes, Route } from "react-router-dom";
import OrderList from "./components/OrderList";

const App = () => {
  
    return (
    <Container maxWidth="lg" sx={{ paddingY: 4 }}>
      <Typography variant="h4" gutterBottom>
        Order Management
      </Typography>

      <Routes>
        <Route path="/" element={<OrderList />} />
      </Routes>
    </Container>
  );
};

export default App;