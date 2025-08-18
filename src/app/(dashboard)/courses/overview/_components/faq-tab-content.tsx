import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "What is the course about?",
    answer:
      "This course is about learning how to build a web application using React.",
  },
  {
    question: "Do I need to have any prior experience?",
    answer:
      "No, this course is designed for beginners. However, basic knowledge of HTML and CSS is helpful.",
  },
  {
    question: "How long is the course?",
    answer:
      "This course is designed to be completed in 4-6 months, with 1-2 hours of study per week.",
  },
];

export function FaqTabContent() {
  return (
    <div className="mt-3">
      <Accordion type="multiple">
        {faqs.map((faq) => (
          <AccordionItem key={faq.question} value={faq.question}>
            <AccordionTrigger>{faq.question}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              {faq.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
