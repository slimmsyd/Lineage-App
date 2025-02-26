'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Users, FileText, Database, X, ExternalLink, Download, Heart } from 'lucide-react';
import { formatFileSize } from '@/lib/utils';
import { useSession } from 'next-auth/react';
import { toast } from 'react-hot-toast';

interface Person {
  id: string;
  name: string;
  _id?: string;
}

interface ImageDetailDialogProps {
  isOpen: boolean;
  onClose: () => void;
  image: {
    id: string;
    url: string;
    filename: string;
    uploadDate: string;
    contentType: string;
    uploadedBy?: {
      name: string;
      avatar?: string;
    };
    
    metadata?: {
      type?: string;
      description?: string;
      location?: string;
      people?: Person[];
      date?: string;
      story?: string;
      storage?: string;
      size?: number;
    };
  };
}

export function ImageDetailDialog({ isOpen, onClose, image }: ImageDetailDialogProps) {
  const [isZoomed, setIsZoomed] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { data: session } = useSession();


  useEffect(() => {
    if (image.contentType === 'video' || image.contentType?.startsWith('video/')) {
      generateThumbnail();
    }
  }, [image.url]);

  useEffect(() => {
    // Check if the media is favorited when the dialog opens
    const checkFavoriteStatus = async () => {
      if (!session?.user?.id) return;
      try {
        const response = await fetch(`/api/users/${session.user.id}/favorites`);
        const data = await response.json();

        console.log("Checking favorite status:", {
          mediaId: image.id,
          favs: data.favorites
        });
        
        if (data.success) {
          // Check if the image.id exists in the favs array
          setIsFavorited(data.favorites?.includes(image.id));
        }
      } catch (error) {
        console.error('Error checking favorite status:', error);
      }
    };

    if (isOpen) {
      checkFavoriteStatus();
    }
  }, [isOpen, image.id, session?.user?.id]);

  const generateThumbnail = () => {
    const video = document.createElement('video');
    video.src = image.url;
    video.crossOrigin = "anonymous"; // If video is from different domain
    video.muted = true;
    video.currentTime = 1; // Seek to 1 second

    video.onloadeddata = () => {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
      const thumbnailUrl = canvas.toDataURL('image/jpeg');
      setThumbnail(thumbnailUrl);
    };

    video.onerror = (e) => {
      console.error('Error generating thumbnail:', e);
      setThumbnail(null);
    };
  };

  const getFileType = (contentType: string | undefined) => {
    if (!contentType) return 'FILE';
    const parts = contentType.split('/');
    return parts.length > 1 ? parts[1].toUpperCase() : 'FILE';
  };

  const toggleZoom = () => setIsZoomed(!isZoomed);

  // Add helper function to get person name
  const getPersonName = (person: Person | string) => {
    if (typeof person === 'string') return person;
    return person.name || 'Unknown';
  };

  const toggleFavorite = async () => {
    if (!session?.user?.id) {
      toast.error('Please sign in to favorite media');
      return;
    }

    try {
      const response = await fetch(`/api/users/${session.user.id}/favorites`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mediaId: image.id }),
      });

      const data = await response.json();
      if (data.success) {
        setIsFavorited(!isFavorited);
        toast.success(data.message);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      toast.error('Failed to update favorite status');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[1200px] p-0 bg-white border-0 overflow-hidden rounded-2xl">
        <DialogTitle className="sr-only">
          Image Details: {image.filename}
        </DialogTitle>
        {/* Top Bar with Actions */}
        <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between p-4 bg-gradient-to-b from-black/50 to-transparent">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-white/90 backdrop-blur-sm text-gray-700 hover:bg-white/80">
              {getFileType(image.contentType)}
            </Badge>
            <Badge variant="secondary" className="bg-white/90 backdrop-blur-sm text-gray-700 hover:bg-white/80">
              {formatFileSize(parseInt(image.metadata?.size?.toString() || '0'))}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleFavorite}
              className="p-2 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white/80 transition-colors"
            >
              <Heart 
                className={`h-4 w-4 ${isFavorited ? 'fill-red-500 text-red-500' : 'text-gray-700'}`} 
              />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white/80 transition-colors"
            >
              <X className="h-4 w-4 text-gray-700" />
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row h-[90vh] md:h-[85vh]">
          {/* Left Side - Image/Video */}
          <div className="relative flex-1 bg-black">
            {(image.contentType === 'video' || image.contentType?.startsWith('video/')) ? (
              <div className="w-full h-full flex items-center justify-center bg-black">
                {thumbnail ? (
                  <div className="relative w-full h-full">
                    <Image
                      src={thumbnail}
                      alt={image.filename}
                      fill
                      className="object-contain"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Button 
                        variant="secondary"
                        onClick={() => {
                          const link = document.createElement('a');
                          link.href = image.url;
                          link.download = image.filename;
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                        }}
                        className="bg-black/50 hover:bg-black/70 text-white"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download Video
                      </Button>
                    </div>
                  </div>
                ) : (
                  // Fallback loading state
                  <div className="flex items-center justify-center p-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                  </div>
                )}
              </div>
            ) : (
              <div 
                className={`relative w-full h-full ${isZoomed && !image.contentType?.startsWith('video/') ? 'cursor-zoom-out' : !image.contentType?.startsWith('video/') ? 'cursor-zoom-in' : ''}`}
                onClick={image.contentType?.startsWith('video/') ? undefined : toggleZoom}
                onMouseEnter={() => setShowOverlay(true)}
                onMouseLeave={() => setShowOverlay(false)}
              >
                <Image
                  src={image.url}
                  alt={image.filename}
                  fill
                  className={`object-contain transition-transform duration-300 ${
                    isZoomed ? 'scale-150' : 'scale-100'
                  }`}
                  priority
                />
                
                {/* Hover Overlay */}
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: showOverlay ? 1 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none"
                >
                  <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                    <div className="space-y-2">
                      <h3 className="text-lg font-medium truncate">
                        {image.filename}
                      </h3>
                      <div className="flex items-center gap-3 text-sm text-white/80">
                        {image.uploadedBy && (
                          <div className="flex items-center gap-2">
                            {image.uploadedBy.avatar ? (
                              <div className="w-6 h-6 rounded-full overflow-hidden">
                                <Image
                                  src={image.uploadedBy.avatar}
                                  alt={image.uploadedBy.name}
                                  width={24}
                                  height={24}
                                  className="object-cover"
                                />
                              </div>
                            ) : (
                              <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
                                <Users className="w-3 h-3 text-white/80" />
                              </div>
                            )}
                            <span>{image.uploadedBy.name}</span>
                          </div>
                        )}
                        <span>•</span>
                        <span>{new Date(image.uploadDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}</span>
                        {image.metadata?.location && (
                          <>
                            <span>•</span>
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              <span>{image.metadata.location}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </div>

          {/* Right Side - Details */}
          <div className="w-full md:w-[400px] bg-white border-l border-gray-100">
            <div className="h-full flex flex-col">
              {/* Header Section */}
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900 mb-1">
                  {image.filename}
                </h2>
                <p className="text-sm text-gray-500 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {new Date(image.uploadDate).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </p>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto">
                <div className="p-6 space-y-6">
                  {/* Description */}
                  {image.metadata?.description && (
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium text-gray-900 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-gray-500" />
                        Description
                      </h3>
                      <p className={`text-sm text-gray-600 ${!showFullDescription && 'line-clamp-3'}`}>
                        {image.metadata.description}
                      </p>
                      {image.metadata.description.length > 150 && (
                        <button
                          onClick={() => setShowFullDescription(!showFullDescription)}
                          className="text-xs text-indigo-600 hover:text-indigo-700"
                        >
                          {showFullDescription ? 'Show less' : 'Read more'}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Location */}
                  {image.metadata?.location && (
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium text-gray-900 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-500" />
                        Location
                      </h3>
                      <p className="text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                        {image.metadata.location}
                      </p>
                    </div>
                  )}

                  {/* People */}
                  {image.metadata?.people && image.metadata.people.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium text-gray-900 flex items-center gap-2">
                        <Users className="w-4 h-4 text-gray-500" />
                        People
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {image.metadata.people.map((person, index) => (
                          <Badge
                            key={index}
                            variant="secondary"
                            className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors px-3 py-1"
                          >
                            {getPersonName(person)}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Story */}
                  {image.metadata?.story && (
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium text-gray-900 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-gray-500" />
                        Story
                      </h3>
                      <div className="bg-gray-50 p-4 rounded-xl">
                        <p className="text-sm text-gray-600 whitespace-pre-wrap">
                          {image.metadata.story}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="p-6 border-t border-gray-100">
                <div className="flex gap-3">
                  <Button 
                    variant="outline" 
                    className="flex-1 border-gray-200 hover:bg-gray-50"
                    onClick={() => window.open(image.url, '_blank')}
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Original
                  </Button>
                  <Button 
                    className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90"
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = image.url;
                      link.download = image.filename;
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                    }}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
} 