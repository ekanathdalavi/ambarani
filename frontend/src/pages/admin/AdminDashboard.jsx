import { useEffect, useState } from "react";
import Container from "../../components/Container";
import SectionHeading from "../../components/SectionHeading";
import api from "../../services/api";

export default function AdminDashboard() {
  const [check, setCheck] = useState("Checking with the server...");

  // Proves the server itself accepts this browser as an admin
  useEffect(() => {
    api
      .get("/admin/ping")
      .then((res) => setCheck(res.data.message))
      .catch((err) => setCheck(err.userMessage));
  }, []);

  return (
    <Container className="py-12">
      <SectionHeading eyebrow="Admin" title="Dashboard" subtitle="Product, order and sales tools arrive in Phases 9 to 14." />
      <p className="text-center text-sm text-charcoal/70">Server check: {check}</p>
    </Container>
  );
}