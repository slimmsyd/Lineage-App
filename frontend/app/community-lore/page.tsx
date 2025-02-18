'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollText, BookOpen, Users, Shield, Upload, FileText, Globe, History, ArrowLeft, Sparkles } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

interface Story {
  id: string;
  title: string;
  content: string;
  author: string;
  date: string;
  type: 'text' | 'audio' | 'video';
  status: 'draft' | 'pending' | 'validated';
  validations: number;
  media?: string;
}

export default function CommunityLore() {
  const [activeTab, setActiveTab] = useState('stories');
  const [stories, setStories] = useState<Story[]>([
    {
      id: '1',
      title: 'The Great Migration Story',
      content: 'Our family\'s journey from the old country...',
      author: 'Grandmother Sarah',
      date: '2024-03-15',
      type: 'text',
      status: 'validated',
      validations: 3
    },
    {
      id: '2',
      title: 'Traditional Recipe Collection',
      content: 'Passed down through generations...',
      author: 'Uncle James',
      date: '2024-03-14',
      type: 'text',
      status: 'pending',
      validations: 1
    }
  ]);
  const [isAddingStory, setIsAddingStory] = useState(false);
  const [newStory, setNewStory] = useState({
    title: '',
    content: '',
    type: 'text' as const
  });

  const onDrop = async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        
        // Upload to Arweave
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData
        });
        
        const data = await response.json();
        if (data.success) {
          toast.success('File uploaded successfully');
          // Handle the uploaded file URI
          setNewStory(prev => ({
            ...prev,
            media: data.uri
          }));
        }
      } catch (error) {
        console.error('Error uploading file:', error);
        toast.error('Failed to upload file');
      }
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg'],
      'audio/*': ['.mp3', '.wav'],
      'video/*': ['.mp4', '.mov']
    }
  });

  const handleAddStory = async () => {
    if (!newStory.title || !newStory.content) {
      toast.error('Please fill in all required fields');
      return;
    }

    const story: Story = {
      id: Date.now().toString(),
      ...newStory,
      author: 'Current User', // Replace with actual user name
      date: new Date().toISOString().split('T')[0],
      status: 'pending',
      validations: 0
    };

    setStories(prev => [...prev, story]);
    setNewStory({ title: '', content: '', type: 'text' });
    setIsAddingStory(false);
    toast.success('Story added successfully');
  };

  const handleValidate = async (storyId: string) => {
    setStories(prev =>
      prev.map(story =>
        story.id === storyId
          ? {
              ...story,
              validations: story.validations + 1,
              status: story.validations + 1 >= 2 ? 'validated' : 'pending'
            }
          : story
      )
    );
    toast.success('Story validated');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation Bar */}
      <nav className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            <div className="flex items-center">
              <Link href="/dashboard" className="flex items-center text-gray-600 hover:text-gray-900 transition-colors">
                <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
                <span className="text-xs font-medium tracking-wide">Back to Dashboard</span>
              </Link>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                variant="ghost" 
                className="h-8 text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                size="sm"
              >
                <Shield className="w-3.5 h-3.5 mr-1.5" />
                <span className="text-xs tracking-wide">Validation Queue</span>
              </Button>
              <Button 
                className="h-8 bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700"
                size="sm"
              >
                <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                <span className="text-xs tracking-wide">New Story</span>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <header className="mb-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-2"
          >
            <h1 className="text-2xl font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 text-transparent bg-clip-text tracking-tight">
              Community Lore
            </h1>
            <p className="text-sm text-gray-500 max-w-xl mx-auto tracking-wide leading-relaxed">
              Preserve your family's cultural heritage and ancestral stories in an immutable, 
              decentralized format. Each story is validated by the community and stored permanently.
            </p>
          </motion.div>
        </header>

        <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="flex justify-center">
            <TabsList className="bg-gray-50/50 border border-gray-100 p-0.5 shadow-sm">
              <TabsTrigger 
                value="stories" 
                className="text-xs px-3 py-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white"
              >
                <ScrollText className="w-3.5 h-3.5 mr-1.5" />
                Stories
              </TabsTrigger>
              <TabsTrigger 
                value="artifacts" 
                className="text-xs px-3 py-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white"
              >
                <History className="w-3.5 h-3.5 mr-1.5" />
                Artifacts
              </TabsTrigger>
              <TabsTrigger 
                value="validation" 
                className="text-xs px-3 py-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white"
              >
                <Shield className="w-3.5 h-3.5 mr-1.5" />
                Validation
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="stories" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {stories.map((story) => (
                <motion.div
                  key={story.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className="group hover:shadow-md transition-all duration-300 bg-white border-gray-100">
                    <CardHeader className="p-4 pb-3">
                      <CardTitle className="text-sm font-medium text-gray-900 leading-snug">{story.title}</CardTitle>
                      <CardDescription className="text-xs text-gray-500 tracking-wide">
                        By {story.author} • {story.date}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <p className="text-xs text-gray-600 mb-3 line-clamp-3 leading-relaxed">{story.content}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`
                            px-2 py-0.5 rounded-full text-[10px] font-medium tracking-wide
                            ${story.status === 'validated' 
                              ? 'bg-green-50 text-green-600' 
                              : 'bg-amber-50 text-amber-600'
                            }
                          `}>
                            {story.status === 'validated' ? 'Validated' : `${story.validations}/2 Validations`}
                          </div>
                        </div>
                        {story.status !== 'validated' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-purple-50 hover:text-purple-600"
                            onClick={() => handleValidate(story.id)}
                          >
                            <span className="text-[10px] font-medium tracking-wide">Validate</span>
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="artifacts" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="group hover:shadow-md transition-all duration-300 bg-white border-gray-100">
                  <CardHeader className="p-4 pb-3">
                    <CardTitle className="text-sm font-medium text-gray-900 leading-snug">Traditional Family Recipe Book</CardTitle>
                    <CardDescription className="text-xs text-gray-500 tracking-wide">
                      Digitized • Pending Validation
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <p className="text-xs text-gray-600 mb-3 line-clamp-3 leading-relaxed">
                      A collection of family recipes passed down through generations...
                    </p>
                    <div className="flex items-center gap-2">
                      <div className="px-2 py-0.5 rounded-full text-[10px] font-medium tracking-wide bg-amber-50 text-amber-600">
                        1/3 Validations
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </TabsContent>

          <TabsContent value="validation" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card className="bg-white border-gray-100">
                <CardHeader className="p-4 pb-3">
                  <CardTitle className="text-sm font-medium text-gray-900">Pending Validations</CardTitle>
                  <CardDescription className="text-xs text-gray-500 tracking-wide">
                    Stories and artifacts waiting for community validation
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="space-y-3">
                    {stories
                      .filter(story => story.status === 'pending')
                      .map(story => (
                        <motion.div
                          key={story.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                          className="p-3 rounded-lg bg-gray-50 border border-gray-100 hover:shadow-sm transition-all duration-300"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="text-xs font-medium text-gray-900">{story.title}</h3>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 hover:bg-purple-50 hover:text-purple-600"
                              onClick={() => handleValidate(story.id)}
                            >
                              <span className="text-[10px] font-medium tracking-wide">Validate</span>
                            </Button>
                          </div>
                          <p className="text-[11px] text-gray-600 mb-2 line-clamp-2 leading-relaxed">
                            {story.content}
                          </p>
                          <div className="flex items-center gap-2 text-[10px] text-gray-500">
                            <span>{story.validations}/2 validations required</span>
                            <span>•</span>
                            <span>Added by {story.author}</span>
                          </div>
                        </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border-gray-100">
                <CardHeader className="p-4 pb-3">
                  <CardTitle className="text-sm font-medium text-gray-900">Validation Guidelines</CardTitle>
                  <CardDescription className="text-xs text-gray-500 tracking-wide">
                    Ensure the authenticity and accuracy of community contributions
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="p-1.5 rounded-lg bg-purple-50">
                        <Shield className="w-4 h-4 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="text-xs font-medium mb-1 text-gray-900">Multi-Signature Validation</h3>
                        <p className="text-[11px] text-gray-600 leading-relaxed">
                          Each story or artifact requires validation from multiple family members
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="p-1.5 rounded-lg bg-purple-50">
                        <BookOpen className="w-4 h-4 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="text-xs font-medium mb-1 text-gray-900">Historical Accuracy</h3>
                        <p className="text-[11px] text-gray-600 leading-relaxed">
                          Verify dates, names, and events against family records
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="p-1.5 rounded-lg bg-purple-50">
                        <Globe className="w-4 h-4 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="text-xs font-medium mb-1 text-gray-900">Cultural Context</h3>
                        <p className="text-[11px] text-gray-600 leading-relaxed">
                          Ensure stories respect and accurately represent cultural traditions
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
} 