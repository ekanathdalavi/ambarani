import Button from "../../components/Button";
import Container from "../../components/Container";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <h1 className="text-6xl text-maroon">404</h1>
      <p className="mt-3 text-charcoal/70">This page could not be found.</p>
      <Button to="/" className="mt-6">Back to Home</Button>
    </Container>
  );
}