'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ThumbsUp, MessageSquare, PlusCircle, Loader2, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { db, auth } from '@/config/firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, updateDoc, increment, deleteDoc, writeBatch, runTransaction } from 'firebase/firestore';
import { useAuth } from '@/components/auth/auth-provider';
import TimeAgo from 'react-timeago'; // Use a library for relative time
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from '@/components/ui/skeleton';

interface Idea {
  id: string;
  title: string;
  description: string;
  authorId: string;
  authorName: string;
  authorPhotoURL?: string | null;
  createdAt: any; // Firestore timestamp or Date
  upvotes: number;
  commentCount: number; // We might track this separately or just link to comments
  // We need to track *who* upvoted to prevent multiple votes
}

interface Upvote {
    userId: string;
    ideaId: string;
}

export default function IdeasPage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [userUpvotes, setUserUpvotes] = useState<Set<string>>(new Set()); // Stores IDs of ideas user upvoted
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newIdeaTitle, setNewIdeaTitle] = useState('');
  const [newIdeaDescription, setNewIdeaDescription] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Fetch Ideas
  useEffect(() => {
    setLoading(true);
    setError(null);
    // TODO: Add Firestore rules: Allow reads for everyone, writes for authenticated users
    const q = query(collection(db, 'ideas'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const fetchedIdeas: Idea[] = [];
      querySnapshot.forEach((doc) => {
        fetchedIdeas.push({ id: doc.id, ...doc.data() } as Idea);
      });
      setIdeas(fetchedIdeas);
      setLoading(false);
    }, (err) => {
      console.error("Error fetching ideas:", err);
      setError("Failed to load ideas. Please try refreshing the page.");
      setLoading(false);
    });

    return () => unsubscribe(); // Cleanup listener on unmount
  }, []);

   // Fetch User Upvotes
   useEffect(() => {
       if (!user) {
           setUserUpvotes(new Set()); // Clear upvotes if user logs out
           return;
       }

       // TODO: Add Firestore rules: Allow user to read only their own upvotes
       const upvotesQuery = query(collection(db, 'upvotes'), where('userId', '==', user.uid));
       const unsubscribeUpvotes = onSnapshot(upvotesQuery, (snapshot) => {
           const upvotedIds = new Set<string>();
           snapshot.forEach(doc => upvotedIds.add(doc.data().ideaId));
           setUserUpvotes(upvotedIds);
       }, (err) => {
           console.error("Error fetching user upvotes:", err);
           // Non-critical error, maybe just log it
       });

       return () => unsubscribeUpvotes();
   }, [user]); // Re-run when user changes


  const handlePostIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({ title: "Authentication Required", description: "Please log in to post an idea.", variant: "destructive" });
      return;
    }
    if (!newIdeaTitle || !newIdeaDescription) {
        toast({ title: "Missing Information", description: "Please provide both a title and description.", variant: "destructive"});
        return;
    }

    setIsSubmitting(true);

    try {
      await addDoc(collection(db, 'ideas'), {
        title: newIdeaTitle,
        description: newIdeaDescription,
        authorId: user.uid,
        authorName: user.displayName || 'Anonymous',
        authorPhotoURL: user.photoURL,
        createdAt: serverTimestamp(),
        upvotes: 0,
        commentCount: 0, // Initialize comment count
      });

      toast({ title: "Idea Posted!", description: "Your strategy idea has been shared." });
      setNewIdeaTitle('');
      setNewIdeaDescription('');
      setIsDialogOpen(false); // Close dialog on success
    } catch (error) {
      console.error('Error posting idea:', error);
      toast({ title: "Submission Error", description: "Could not post your idea. Please try again.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

   const handleUpvote = async (ideaId: string) => {
        if (!user) {
            toast({ title: "Login Required", description: "Please log in to upvote ideas.", variant: "destructive" });
            return;
        }

        const ideaRef = doc(db, 'ideas', ideaId);
        const upvoteRef = doc(db, 'upvotes', `${user.uid}_${ideaId}`); // Unique ID for upvote doc

        try {
            await runTransaction(db, async (transaction) => {
                const upvoteDoc = await transaction.get(upvoteRef);

                if (upvoteDoc.exists()) {
                    // User already upvoted, so remove upvote (downvote)
                    transaction.delete(upvoteRef);
                    transaction.update(ideaRef, { upvotes: increment(-1) });
                    // Update local state immediately for responsiveness
                    setUserUpvotes(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(ideaId);
                        return newSet;
                    });
                     setIdeas(prevIdeas => prevIdeas.map(idea =>
                        idea.id === ideaId ? { ...idea, upvotes: idea.upvotes - 1 } : idea
                    ));
                    toast({ title: "Upvote Removed" });
                } else {
                    // User hasn't upvoted, so add upvote
                    transaction.set(upvoteRef, { userId: user.uid, ideaId: ideaId });
                    transaction.update(ideaRef, { upvotes: increment(1) });
                     // Update local state immediately
                     setUserUpvotes(prev => new Set(prev).add(ideaId));
                      setIdeas(prevIdeas => prevIdeas.map(idea =>
                        idea.id === ideaId ? { ...idea, upvotes: idea.upvotes + 1 } : idea
                     ));
                    toast({ title: "Idea Upvoted!" });
                }
            });
        } catch (error) {
            console.error("Error handling upvote:", error);
            toast({ title: "Error", description: "Could not process upvote. Please try again.", variant: "destructive" });
        }
    };

  // TODO: Implement comment functionality (likely linking to a separate page/modal per idea)

  return (
    <div className="container mx-auto py-12 px-4 md:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold">Strategy Ideas</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
             <Button disabled={authLoading || !user} onClick={() => setIsDialogOpen(true)}>
                {authLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
                Post New Idea
             </Button>
          </DialogTrigger>
           {!authLoading && !user && (
                <p className="text-sm text-muted-foreground mt-2 sm:mt-0">
                    <Link href="/login" className="underline">Log in</Link> to post an idea.
                </p>
            )}
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Share Your Strategy Idea</DialogTitle>
              <DialogDescription>
                Describe your quantitative strategy concept. Keep it high-level.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handlePostIdea}>
                <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="title" className="text-right">
                    Title
                    </Label>
                    <Input
                    id="title"
                    value={newIdeaTitle}
                    onChange={(e) => setNewIdeaTitle(e.target.value)}
                    className="col-span-3"
                    placeholder="e.g., Mean Reversion on Volatility Index"
                    required
                    disabled={isSubmitting}
                    />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right">
                    Description
                    </Label>
                    <Textarea
                    id="description"
                    value={newIdeaDescription}
                    onChange={(e) => setNewIdeaDescription(e.target.value)}
                    className="col-span-3"
                    placeholder="Briefly explain the core logic, assets involved, and potential signals."
                    required
                    disabled={isSubmitting}
                    rows={4}
                    />
                </div>
                </div>
                 <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} disabled={isSubmitting}>Cancel</Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Post Idea
                    </Button>
                </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

       {error && (
         <Alert variant="destructive" className="mb-6">
           <AlertCircle className="h-4 w-4" />
           <AlertTitle>Error</AlertTitle>
           <AlertDescription>{error}</AlertDescription>
         </Alert>
       )}

        {loading ? (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                    <Card key={i}>
                        <CardHeader>
                           <Skeleton className="h-5 w-3/4 mb-2" />
                           <Skeleton className="h-4 w-1/2" />
                        </CardHeader>
                        <CardContent>
                           <Skeleton className="h-4 w-full mb-1" />
                           <Skeleton className="h-4 w-full mb-1" />
                           <Skeleton className="h-4 w-5/6" />
                        </CardContent>
                         <CardFooter className="flex justify-between">
                            <Skeleton className="h-8 w-16" />
                            <Skeleton className="h-8 w-16" />
                        </CardFooter>
                    </Card>
                ))}
            </div>
        ) : ideas.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ideas.map((idea) => (
                <Card key={idea.id} className="flex flex-col">
                <CardHeader className="pb-4">
                    <CardTitle className="text-lg">{idea.title}</CardTitle>
                    <div className="flex items-center text-xs text-muted-foreground pt-1">
                    {/* Optional: Add author avatar */}
                    {/* <Avatar className="h-5 w-5 mr-1.5">
                        <AvatarImage src={idea.authorPhotoURL ?? undefined} />
                        <AvatarFallback>{idea.authorName.substring(0, 1)}</AvatarFallback>
                    </Avatar> */}
                    <span>By {idea.authorName}</span>
                    <span className="mx-1.5">•</span>
                     {idea.createdAt && (
                        <TimeAgo date={idea.createdAt.toDate ? idea.createdAt.toDate() : new Date(idea.createdAt)} />
                     )}
                    </div>
                </CardHeader>
                <CardContent className="flex-grow">
                    <p className="text-sm text-muted-foreground line-clamp-3">{idea.description}</p>
                </CardContent>
                <CardFooter className="flex justify-between items-center pt-4 border-t">
                     <Button
                        variant={userUpvotes.has(idea.id) ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleUpvote(idea.id)}
                        disabled={authLoading || !user} // Disable if auth loading or not logged in
                        aria-pressed={userUpvotes.has(idea.id)}
                        >
                        <ThumbsUp className={`mr-1.5 h-4 w-4 ${userUpvotes.has(idea.id) ? '' : ''}`} />
                        {idea.upvotes ?? 0}
                     </Button>
                    <Button variant="ghost" size="sm" className="text-muted-foreground" disabled> {/* TODO: Enable/Link when comments implemented */}
                    <MessageSquare className="mr-1.5 h-4 w-4" />
                    {idea.commentCount ?? 0} Comments
                    </Button>
                </CardFooter>
                </Card>
            ))}
            </div>
      ) : (
         <div className="text-center py-16">
            <p className="text-lg text-muted-foreground">No ideas posted yet.</p>
            <p className="text-sm text-muted-foreground mt-2">Be the first one to share!</p>
         </div>
      )}
    </div>
  );
}
