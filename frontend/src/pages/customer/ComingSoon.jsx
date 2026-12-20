import Button from "../../components/Button";
import Container from "../../components/Container";
import SectionHeading from "../../components/SectionHeading";

export default function ComingSoon({ title }) {
  return (
    <Container className="py-24 text-center">
      <SectionHeading eyebrow="Coming soon" title={title} subtitle="This page is being built." />
      <Button to="/">Back to Home</Button>
    </Container>
  );
}