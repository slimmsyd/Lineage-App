'use client';

import { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Calendar, Clock, X, Sparkles, ChevronDown, Loader2, Volume2, VolumeX } from 'lucide-react';
import Image from 'next/image';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format, differenceInMonths, differenceInDays, addYears, isAfter } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface TimeRemaining {
  years: number;
  months: number;
  days: number;
  totalMonthsLeft: number;
  totalDaysLeft: number;
  percentageComplete: number;
}

interface WebhookData {
  name: string;
  email: string;
  birthDate: string;
  summary: string;
  totalDaysRemaining: string;
  lifeProgress: string;
  details: {
    yearsLeft: string;
    monthsLeft: string;
    daysLeft: string;
    totalDays: string;
  };
  submittedAt: string;
  aiMessage?: string;
  emailContent: {
    subject: string;
    body: string;
  };
  audioContent?: {
    base64Data: string;
    contentType: string;
    fileName: string;
  };
}

interface CradleToGravePopupProps {
  showCradleToGravePopup: boolean;
  setShowCradleToGravePopup: (show: boolean) => void;
}

export function CradleToGravePopup({ showCradleToGravePopup, setShowCradleToGravePopup }: CradleToGravePopupProps) {
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [selectedDay, setSelectedDay] = useState<string>('');
  const [date, setDate] = useState<Date>();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [showCalculation, setShowCalculation] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining | null>(null);
  const [calculationDetails, setCalculationDetails] = useState<string[]>([]);
  const [aiResponse, setAiResponse] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savingToDb, setSavingToDb] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Generate years from 1900 to current year
  const years = Array.from({ length: new Date().getFullYear() - 1900 + 1 }, (_, i) => 
    (1900 + i).toString()
  ).reverse();

  // Generate months
  const months = [
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' }
  ];

  // Generate days based on selected month and year
  const getDaysInMonth = (year: string, month: string) => {
    if (!year || !month) return [];
    const daysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => (i + 1).toString());
  };

  // Update date when year, month, or day changes
  useEffect(() => {
    if (selectedYear && selectedMonth && selectedDay) {
      const newDate = new Date(
        parseInt(selectedYear),
        parseInt(selectedMonth) - 1,
        parseInt(selectedDay)
      );
      setDate(newDate);
    }
  }, [selectedYear, selectedMonth, selectedDay]);

  const calculateTimeRemaining = (birthDate: Date): TimeRemaining => {
    const now = new Date();
    
    // Validate birth date
    if (isAfter(birthDate, now)) {
      throw new Error("Birthday can't be in the future!");
    }

    // Calculate 100 years from birth date
    const hundredYears = addYears(birthDate, 100);
    
    // Calculate total values
    const totalMonths = differenceInMonths(hundredYears, birthDate);
    const totalDays = differenceInDays(hundredYears, birthDate);
    
    // Calculate lived values
    const monthsLived = differenceInMonths(now, birthDate);
    const daysLived = differenceInDays(now, birthDate);
    
    // Calculate remaining values
    const monthsLeft = totalMonths - monthsLived;
    const daysLeft = totalDays - daysLived;
    
    // Calculate years, months, and days remaining
    const years = Math.floor(monthsLeft / 12);
    const months = monthsLeft % 12;
    const days = daysLeft % 30;
    
    // Calculate percentage of life completed
    const percentageComplete = (monthsLived / totalMonths) * 100;

    // Store calculation details for display
    setCalculationDetails([
      `Total months in 100 years: ${totalMonths}`,
      `Months you've lived: ${monthsLived}`,
      `Months remaining: ${monthsLeft}`,
      `Total days remaining: ${daysLeft.toLocaleString()}`,
      `Life journey: ${percentageComplete.toFixed(2)}% complete`
    ]);

    return {
      years,
      months,
      days,
      totalMonthsLeft: monthsLeft,
      totalDaysLeft: daysLeft,
      percentageComplete,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (date) {
      try {
        setIsSubmitting(true);
        const timeLeft = calculateTimeRemaining(date);
        setTimeRemaining(timeLeft);
        
        // Prepare data for AI and webhook
        const webhookData: WebhookData = {
          name,
          email,
          birthDate: format(date, "MMMM d, yyyy"),
          summary: `${name} has ${timeLeft.years} years, ${timeLeft.months} months, and ${timeLeft.days} days remaining in their journey to 100 years.`,
          totalDaysRemaining: `${timeLeft.totalDaysLeft.toLocaleString()} days total remaining`,
          lifeProgress: `${timeLeft.percentageComplete.toFixed(1)}% of journey completed`,
          details: {
            yearsLeft: `${timeLeft.years} years`,
            monthsLeft: `${timeLeft.months} months`,
            daysLeft: `${timeLeft.days} days`,
            totalDays: timeLeft.totalDaysLeft.toLocaleString()
          },
          submittedAt: format(new Date(), "MMMM d, yyyy 'at' h:mm a"),
          emailContent: {
            subject: `🔥 ${timeLeft.totalMonthsLeft} months left. Make today count, ${name}!`,
            body: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #6366f1; margin-bottom: 24px; font-size: 24px;">Your Life Journey Calculation</h1>
                
                <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin-bottom: 24px;">
                  <h2 style="color: #4b5563; font-size: 18px; margin-bottom: 16px;">Time Remaining Until 100</h2>
                  <p style="color: #374151; margin-bottom: 8px;">• ${timeLeft.years} years</p>
                  <p style="color: #374151; margin-bottom: 8px;">• ${timeLeft.months} months</p>
                  <p style="color: #374151; margin-bottom: 8px;">• ${timeLeft.days} days</p>
                  <p style="color: #374151; font-weight: bold;">Total: ${timeLeft.totalDaysLeft.toLocaleString()} days remaining</p>
                </div>

                <div style="background: #eef2ff; padding: 20px; border-radius: 8px; margin-bottom: 24px;">
                  <h2 style="color: #4b5563; font-size: 18px; margin-bottom: 16px;">Your Personal Message</h2>
                  <div style="color: #4b5563; line-height: 1.6;">
                    ${aiResponse.split('\n').map(paragraph => `<p style="margin-bottom: 16px;">${paragraph}</p>`).join('')}
                  </div>
                </div>

                <div style="text-align: center; color: #6b7280; font-size: 14px; margin-top: 24px;">
                  <p>Calculated on ${format(new Date(), "MMMM d, yyyy 'at' h:mm a")}</p>
                  <p style="margin-top: 8px;">Life progress: ${timeLeft.percentageComplete.toFixed(1)}% complete</p>
                </div>
              </div>
            `
          }
        };

        console.log("Logging webhook data", webhookData)

        // Save to our database first (only if email is provided)
        if (email) {
          setSavingToDb(true);
          try {
            const dbResponse = await fetch('/api/life-clock', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                email,
                birthDate: date.toISOString(),
                timeRemaining: webhookData.details,
                percentageComplete: timeLeft.percentageComplete,
              }),
            });
            setSavingToDb(false);
          } catch (error) {
            console.error('Error saving to database:', error);
            setSavingToDb(false);
          }
        }

        // Get AI response
        setGeneratingAI(true);
        try {
          const aiResult = await fetch('/api/cradle-to-grave', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              name,
              timeRemaining: webhookData.details,
              lifeProgress: webhookData.lifeProgress,
            }),
          });
          
          const aiData = await aiResult.json();
          if (aiData.message) {
            setAiResponse(aiData.message);
            webhookData.aiMessage = aiData.message;
          }
          if (aiData.success) {
            // Create audio URL from base64 and add to webhook data
            if (aiData.audio) {
              webhookData.audioContent = {
                base64Data: aiData.audio,
                contentType: aiData.contentType,
                fileName: `life-journey-${name.toLowerCase().replace(/\s+/g, '-')}.mp3`
              };
              
              const blob = new Blob(
                [Buffer.from(aiData.audio, 'base64')],
                { type: aiData.contentType }
              );
              const url = URL.createObjectURL(blob);
              setAudioUrl(url);
            }
          }
          setGeneratingAI(false);
        } catch (error) {
          console.error('Error getting AI response:', error);
          setGeneratingAI(false);
        }

        // Send to webhook
        try {
          const response = await fetch('https://hook.us2.make.com/8x8cw6ahhpr0f8i8m2ipo5uk42po6nv1', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify(webhookData),
          });
          
          const responseData = await response.text();
          console.log('Webhook response:', response.status, responseData);

          if (!response.ok) {
            console.error('Failed to send data to webhook:', response.status, responseData);
          } else {
            console.log('Successfully sent data to webhook');
          }
        } catch (error) {
          console.error('Error sending data to webhook:', error);
        }

        setShowCalculation(true);
      } catch (error) {
        alert(error instanceof Error ? error.message : 'Invalid date');
        setDate(undefined);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleClose = () => {
    setShowCradleToGravePopup(false);
    localStorage.setItem('cradleToGraveShown', 'true');
  };

  // Add this function to handle audio playback
  const toggleAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <Dialog open={showCradleToGravePopup} onOpenChange={setShowCradleToGravePopup}>
      <DialogContent className="sm:max-w-[500px] bg-gradient-to-b from-white to-gray-50 border-0 p-0 overflow-hidden rounded-2xl max-h-[90vh] flex flex-col">
        {/* Top Decorative Banner */}
        <div className="bg-gradient-to-r from-purple-500 via-blue-500 to-purple-500 h-2 w-full flex-shrink-0" />
        
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute right-4 top-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
        >
          <X className="h-4 w-4 text-gray-500" />
        </button>

        <div className="p-4 sm:p-6 overflow-y-auto flex-grow">
          <DialogHeader className="space-y-4 sm:space-y-6">
            {/* Logo Container */}
            <div className="flex justify-center w-full">
              <div className="w-full max-w-[150px]">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 blur-2xl rounded-full" />
                  <div className="relative z-10 p-2 flex justify-center">
                    <Clock className="w-12 h-12 sm:w-16 sm:h-16 text-purple-500" />
                  </div>
                </div>
              </div>
            </div>

            {/* Title & Description */}
            <div className="space-y-2">
              <DialogTitle className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent text-center">
                Your Life Journey
              </DialogTitle>
              <DialogDescription className="text-gray-600 text-base sm:text-lg max-w-sm mx-auto text-center">
                Discover the precious time ahead and make every moment count.
              </DialogDescription>
            </div>
          </DialogHeader>

          {!showCalculation ? (
            <motion.form 
              onSubmit={handleSubmit}
              className="mt-10 space-y-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Input Card */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-8">
                <div className="space-y-4">
                  <label className="text-sm font-medium text-gray-900">
                    What's your name?
                  </label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    required
                    className="border-gray-200 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:ring-purple-500 h-12"
                  />
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-medium text-gray-900">
                    Your email address
                  </label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email (optional)"
                    className="border-gray-200 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:ring-purple-500 h-12"
                  />
                </div>

                <div className="space-y-4 text-black">
                  <label className="text-sm font-medium text-gray-900">
                    When were you born?
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {/* Year Select */}
                    <Select
                      value={selectedYear}
                      onValueChange={setSelectedYear}
                    >
                      <SelectTrigger className="h-12 bg-gray-50 text-black">
                        <SelectValue placeholder="Year" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px]">
                        {years.map(year => (
                          <SelectItem key={year} value={year}>
                            {year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {/* Month Select */}
                    <Select
                      value={selectedMonth}
                      onValueChange={setSelectedMonth}
                      disabled={!selectedYear}
                    >
                      <SelectTrigger className="h-12 bg-gray-50 text-black">
                        <SelectValue placeholder="Month" />
                      </SelectTrigger>
                      <SelectContent>
                        {months.map(month => (
                          <SelectItem key={month.value} value={month.value}>
                            {month.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {/* Day Select */}
                    <Select
                      value={selectedDay}
                      onValueChange={setSelectedDay}
                      disabled={!selectedYear || !selectedMonth}
                    >
                      <SelectTrigger className="h-12 bg-gray-50 text-black  ">
                        <SelectValue placeholder="Day" />
                      </SelectTrigger>
                      <SelectContent>
                        {getDaysInMonth(selectedYear, selectedMonth).map(day => (
                          <SelectItem key={day} value={day}>
                            {day}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {date && (
                    <p className="text-sm text-gray-500 mt-2">
                      Selected: {format(date, "MMMM d, yyyy")}
                    </p>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                disabled={!name || !date || isSubmitting}
                className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:opacity-90 py-6 rounded-xl font-medium text-lg shadow-lg shadow-purple-200 transition-all hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>
                      {savingToDb ? 'Saving...' : 
                       generatingAI ? 'Generating Message...' : 
                       'Processing...'}
                    </span>
                  </div>
                ) : (
                  <>
                    Calculate Your Journey
                    <Sparkles className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>

              {/* Loading States Display */}
              {isSubmitting && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-4 space-y-2"
                >
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <div className={`h-2 w-2 rounded-full ${savingToDb ? 'bg-blue-500 animate-pulse' : 'bg-green-500'}`} />
                    <span>Saving your data</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <div className={`h-2 w-2 rounded-full ${generatingAI ? 'bg-blue-500 animate-pulse' : savingToDb ? 'bg-gray-300' : 'bg-green-500'}`} />
                    <span>Generating your personal message</span>
                  </div>
                </motion.div>
              )}
            </motion.form>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-10 space-y-10"
            >
              <div className="text-center space-y-3">
                <p className="text-2xl font-medium text-gray-900">Hello {name},</p>
                <p className="text-gray-600 text-lg">Your journey to 100 years includes:</p>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-4">
                {[
                  { value: timeRemaining?.years, label: "Years", color: "purple" },
                  { value: timeRemaining?.months, label: "Months", color: "blue" },
                  { value: timeRemaining?.days, label: "Days", color: "purple" },
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`bg-${item.color}-50 rounded-xl p-4 sm:p-6 text-center transform hover:scale-105 transition-transform`}
                  >
                    <div className={`text-3xl sm:text-4xl font-bold text-${item.color}-500 mb-2`}>
                      {item.value}
                    </div>
                    <div className="text-sm sm:text-base text-gray-600">{item.label}</div>
                  </motion.div>
                ))}
              </div>

              {/* Total Days Display */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-blue-50 rounded-xl p-4 sm:p-6 text-center transform hover:scale-105 transition-transform"
              >
                <div className="text-2xl sm:text-3xl font-bold text-blue-500 mb-2">
                  {timeRemaining?.totalDaysLeft.toLocaleString()}
                </div>
                <div className="text-sm sm:text-base text-gray-600">Total Days Remaining</div>
              </motion.div>

              {/* Progress Bar */}
              <div className="space-y-3">
                <div className="flex justify-between text-base text-gray-600">
                  <span>Life Journey Progress</span>
                  <span>{timeRemaining?.percentageComplete.toFixed(1)}%</span>
                </div>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${timeRemaining?.percentageComplete || 0}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full bg-gradient-to-r from-purple-500 to-blue-500"
                  />
                </div>
              </div>

              {/* Calculation Details */}
              <motion.div 
                className="bg-white rounded-xl p-6 border border-gray-100"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <h3 className="text-base font-medium text-gray-900 mb-4">Your Life Journey Details</h3>
                <div className="space-y-3">
                  {calculationDetails.map((detail, index) => (
                    <motion.p
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.7 + index * 0.1 }}
                      className="text-base text-gray-600"
                    >
                      {detail}
                    </motion.p>
                  ))}
                </div>
              </motion.div>

              {/* AI Response */}
              {aiResponse && (
                <motion.div 
                  className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-6 border border-purple-100"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-medium text-gray-900">Your Personal Message</h3>
                    {audioUrl && (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={toggleAudio}
                          className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                        >
                          {isPlaying ? (
                            <VolumeX className="h-5 w-5 text-gray-600" />
                          ) : (
                            <Volume2 className="h-5 w-5 text-gray-600" />
                          )}
                        </button>
                        <audio
                          ref={audioRef}
                          src={audioUrl}
                          onEnded={() => setIsPlaying(false)}
                          className="hidden"
                        />
                      </div>
                    )}
                  </div>
                  <div className="prose prose-sm max-w-none">
                    {aiResponse.split('\n').map((paragraph, index) => (
                      <p key={index} className="text-gray-600 mb-4 last:mb-0">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </motion.div>
              )}

              <div className="text-center space-y-4 sm:space-y-6">
                {/* Calculation Methodology */}
                <div className="mt-4 text-xs text-gray-500">
                  <details className="group">
                    <summary className="cursor-pointer flex items-center justify-center gap-1">
                      <ChevronDown className="h-3 w-3 transform transition-transform group-open:rotate-180" />
                      <span className="underline-offset-4 hover:underline">How we calculate your time</span>
                    </summary>
                    <div className="mt-2 text-left space-y-1 bg-gray-50 p-3 rounded-lg">
                      <p>• Base calculation: 100 years from birth date</p>
                      <p>• Total days = 36,500 (100 years × 365 days)</p>
                      <p>• Remaining time = (100 years from birth) - current date</p>
                      <p>• Years left = Floor(remaining months ÷ 12)</p>
                      <p>• Months left = remaining months mod 12</p>
                      <p>• Days left = remaining days mod 30</p>
                      <p>• Progress % = (months lived ÷ total months) × 100</p>
                    </div>
                  </details>
                </div>

                <p className="text-sm sm:text-base text-gray-500 max-w-sm mx-auto">
                  Every moment is an opportunity to create lasting memories. Start building your legacy today.
                </p>
                <Button
                  onClick={handleClose}
                  className="bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl py-4 sm:py-6 px-8 hover:opacity-90 transition-opacity shadow-lg shadow-purple-200 hover:shadow-xl text-base sm:text-lg"
                >
                  Begin Your Journey
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
} 