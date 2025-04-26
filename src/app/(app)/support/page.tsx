'use client';

import { useState } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/config/firebase'; // Import Firestore instance
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '@/components/auth/auth-provider';

const faqItems = [
  {
    value: 'faq-1',
    question: 'What is QuantStrategies Hub?',
    answer: 'QuantStrategies Hub is a platform to explore, analyze, and discuss quantitative trading strategies. We provide information and mock data for educational purposes.',
  },
  {
    value: 'faq-2',
    question: 'Is the data real-time?',
    answer: 'Currently, the platform uses simulated or delayed data for demonstration. We plan to integrate real-time data sources in the future. Do not base real trading decisions on the data presented here.',
  },
  {
      value: 'faq-3',
      question: 'Can I connect my brokerage account?',
      answer: 'No, QuantStrategies Hub does not offer brokerage integration or live trading capabilities at this time. It is purely an informational and educational tool.',
  },
  {
      value: 'faq-4',
      question: 'Is this financial advice?',
      answer: 'Absolutely not. All content, data, and strategy information provided on QuantStrategies Hub is for educational and illustrative purposes only. It does not constitute financial, investment, or trading advice. Consult with a qualified financial professional before making any investment decisions.',
  },
   {
      value: 'faq-5',
      question: 'How are the strategies implemented?',
      answer: 'The strategy pages show conceptual implementations and illustrative performance based on simplified rules and mock data. They may not reflect the full complexity or real-world performance of such strategies.',
   },
];

export default function SupportPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [name, setName] = useState(user?.displayName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!subject || !message || !email) {
        toast({ title: "Missing Information", description: "Please fill in email, subject, and message.", variant: "destructive"});
        setIsSubmitting(false);
        return;
    }

    try {
      // TODO: Add Firestore rules to allow authenticated users (or anyone, depending on policy) to write to 'supportRequests'
      const docRef = await addDoc(collection(db, 'supportRequests'), {
        name: name || 'Not Provided', // Use name if available
        email: email,
        subject: subject,
        message: message,
        userId: user?.uid ?? null, // Store user ID if logged in
        createdAt: serverTimestamp(),
        status: 'new', // Initial status
      });

      console.log('Support request submitted with ID: ', docRef.id);
      toast({ title: "Message Sent!", description: "Thank you for contacting us. We'll get back to you soon." });
      // Clear the form
      setName(user?.displayName ?? ''); // Reset to logged-in user's name/email or empty
      setEmail(user?.email ?? '');
      setSubject('');
      setMessage('');
    } catch (error) {
      console.error('Error submitting support request:', error);
      toast({ title: "Submission Error", description: "Could not send message. Please try again later.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto max-w-4xl py-12 px-4 md:px-6 lg:px-8">
      <h1 className="text-3xl font-bold mb-8 text-center">Support Center</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* FAQ Section */}
        <div>
          <h2 className="text-2xl font-semibold mb-6">Frequently Asked Questions</h2>
          <Accordion type="single" collapsible className="w-full">
            {faqItems.map((item) => (
              <AccordionItem key={item.value} value={item.value}>
                <AccordionTrigger className="text-left">{item.question}</AccordionTrigger>
                <AccordionContent>{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        {/* Contact Form Section */}
        <div>
          <h2 className="text-2xl font-semibold mb-6">Contact Us</h2>
          <Card>
            <CardHeader>
              <CardTitle>Send us a message</CardTitle>
              <CardDescription>We'll get back to you as soon as possible.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                 {/* Conditionally show Name field only if user is not logged in */}
                 {!user && (
                   <div className="space-y-1">
                     <Label htmlFor="name">Name (Optional)</Label>
                     <Input
                       id="name"
                       value={name}
                       onChange={(e) => setName(e.target.value)}
                       placeholder="Your Name"
                       disabled={isSubmitting}
                     />
                   </div>
                 )}
                <div className="space-y-1">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@example.com"
                    required
                    disabled={isSubmitting || !!user?.email} // Disable if logged in and email exists
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Question about..."
                    required
                     disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Enter your message here..."
                    required
                    rows={5}
                     disabled={isSubmitting}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
