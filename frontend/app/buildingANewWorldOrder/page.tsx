'use client'
import Image from 'next/image'
import Link from 'next/link'
import HopfieldNetwork from '../../components/HopfieldNetwork'

export default function Article() {
    return (
        <main className="min-h-screen bg-white text-black">
            {/* Hero Image Section */}
            <div className="relative w-full h-[70vh] mb-12">
                <Image
                    src="/home/NewPillars.png"
                    alt="Building A New World Order"
                    fill
                    className="object-cover object-center"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/50 to-white" />
            </div>

            {/* Content Container */}
            <div className="relative -mt-32">
                {/* Article Header */}
                <header className="max-w-[900px] mx-auto px-4 pt-8 md:pt-16 relative z-10">
                    {/* Categories */}
                    <div className="flex items-center gap-2 text-sm mb-6 flex-wrap">
                        <Link href="#" className="text-blue-600 hover:underline bg-white/90 px-3 py-1 rounded-full backdrop-blur-sm">Philosophy</Link>
                        <span className="text-gray-500">•</span>
                        <Link href="#" className="text-blue-600 hover:underline bg-white/90 px-3 py-1 rounded-full backdrop-blur-sm">Society</Link>
                        <span className="text-gray-500">•</span>
                        <Link href="#" className="text-blue-600 hover:underline bg-white/90 px-3 py-1 rounded-full backdrop-blur-sm">Networks</Link>
                    </div>

                    {/* Title */}
                    <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-8 text-black bg-white/95 p-8 rounded-2xl backdrop-blur-sm shadow-sm">
                        Building A New World Order: The Power of Family Networks
                    </h1>

                    {/* Author Info & Publish Date */}
                    <div className="flex items-center gap-4 mb-8 bg-white/95 p-6 rounded-xl backdrop-blur-sm shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="relative w-12 h-12">
                                <Image
                                    src="/home/NewPillars.png"
                                    alt="Author"
                                    fill
                                    className="rounded-full object-cover ring-2 ring-white"
                                />
                            </div>
                            <div>
                                <p className="font-medium text-black">RememberTheLineage</p>
                                <p className="text-sm text-gray-600">Family Legacy Platform</p>
                            </div>
                        </div>
                        <div className="text-sm text-gray-600 border-l pl-4">
                            <p>Published</p>
                            <p>2024</p>
                        </div>
                    </div>

                </header>

                {/* Article Content */}
                <article className="max-w-[900px] mx-auto px-4">
                    {/* Main Content Sections */}
                    <div className="prose prose-lg max-w-none prose-headings:text-black prose-p:text-gray-800 space-y-16">
                        {/* Introduction */}
                        <div className="space-y-8">
                            <p className="text-xl font-medium text-gray-700">
                                I find it that my spirit draws me to write such things. And what is that? To build a nation, an economy built on universal principles to build back the economic energetic unit of the family.
                            </p>

                            {/* Opening Quote */}
                            <div className="p-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
                                <p className="text-xl text-blue-900 leading-relaxed italic">
                                    "For a human being is a sum total of his relationships, identify him by his nearness to others. Take the Old African epistemology of 'Ubuntu': 'I am because, we are'"
                                </p>
                            </div>
                        </div>

                        {/* Section 1: Modern Intelligence and Networks */}
                        <div className="space-y-6">
                            <h2 className="text-3xl font-bold">The Age of Unlimited Intelligence</h2>
                            <p>
                                For I know we can in today's climate. With the inevitable explosion and acceleration of intelligent agents, it has never been a time in the historical records of modern time, that we had the use of unlimited intelligence at our fingertips. One learns so much everyday, one adds more knowledge into this internal record books. Yet, how does one employ these new studies, these new thoughts and ideas into the world of relations? This man must first require a network.
                            </p>
                        </div>

                        {/* Section 2: Ubuntu Philosophy */}
                        <div className="space-y-6">
                            <h2 className="text-3xl font-bold">The Ubuntu Principle</h2>
                            <div className="bg-gray-50 p-8 rounded-xl">
                                <p>
                                    Their tradition had a high-mind focus on collective well-being over the individual mind. The concept of <span className="italic">"Ubuntu"</span> teaches us that our humanity is inextricably bound up in others.
                                </p>
                            </div>
                        </div>

                        {/* Section 3: The Idealist's Vision */}
                        <div className="space-y-6">
                            <div className="bg-blue-50 p-8 rounded-xl">
                                <p className="italic">
                                    "The reader, may on-look this and say, 'You write this like an idealist'. Truly I do, yet this is possible for I know it is."
                                </p>
                            </div>
                        </div>

                        {/* Section 4: Redefining Family */}
                        <div className="space-y-6">
                            <h2 className="text-3xl font-bold">The True Meaning of Family</h2>
                            <p>
                                Family is the basic unit of civilization. That statement alone could leave the reader puzzled meditating on that, them whom with the reasoning mind will proceed to see the implications + amplifications, then finally the practical applications of such an idea.
                            </p>
                        </div>

                        {/* Section 5: The Hopfield Network Analogy */}
                        <div className="space-y-6">
                            <h2 className="text-3xl font-bold">The Science of Family Networks</h2>
                            <div className="bg-blue-50 p-8 rounded-xl">
                                <p>
                                    There's a beautiful classical model in neuroscience coined the "Hopfield network." So beautiful, it fits the nature of the one core feature of the Kinnected App the <strong>Knowledge Graph Of The Immutable Family Tree</strong>.
                                </p>
                            </div>
                            
                            {/* Add Hopfield Network Visualization */}
                            <div className="my-8">
                                <h3 className="text-xl font-semibold mb-4">Interactive Hopfield Network Demonstration</h3>
                                <HopfieldNetwork />
                                <p className="text-sm text-gray-600 mt-4">
                                    Click on nodes to change their states. The green and red lines represent positive and negative connections between nodes, similar to how family members influence each other.
                                </p>
                            </div>
                        </div>

                        {/* Network Example */}
                        <div className="space-y-6">
                            <div className="bg-gray-50 p-8 rounded-xl">
                                <h3 className="font-bold mb-4">Practical Example</h3>
                                <p>
                                    Let's say 1(me) and 2(shem) are in conversation of an 8 person network. Naturally, if I tell Shem(2) a new way to make a more efficient RAG model for his upcoming kinnection application, we just strengthen a connection, yet even more interesting from a system POV that fact that Shem(2) learn a new way of RAG building, this could be horizontal transfer to 3(Job).
                                </p>
                            </div>
                        </div>

                        {/* Section 6: Current System Analysis */}
                        <div className="space-y-6">
                            <h2 className="text-3xl font-bold">The Oracle Breakdown</h2>
                            
                            {/* Introduction to Oracle Breakdown */}
                            <div className="bg-gray-50 p-8 rounded-xl">
                                <p>
                                    What I write is nothing new, it's just refreshing the old views, or even the views we unconsciously live by but it's not the most dominant of our cognitive faculties. You see collaboration at any cafe, restaurant and so on. Yet, with observation the cooperation is out of necessity toward a "paycheck". It's more functional than transformational if you may. What these models lack is true ascension.
                                </p>
                            </div>

                            {/* Oracle Breakdown Details */}
                            <div className="space-y-4">
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <h3 className="font-bold">Base (Lower-Wage Workers)</h3>
                                    <p>This is where most of the population exists. Workers collaborate, but mainly for survival, not advancement.</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <h3 className="font-bold">Middle (Management & Skilled Professionals)</h3>
                                    <p>This layer has more autonomy, resources, and strategic collaboration.</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <h3 className="font-bold">Top (Wealthy Elites, Decision Makers, Owners)</h3>
                                    <p>This layer doesn't just collaborate but also creates systems of control and direction that dictate how the lower levels interact.</p>
                                </div>
                            </div>

                            {/* Conclusion */}
                            <div className="bg-yellow-50 p-8 rounded-xl border-l-4 border-yellow-500">
                                <p className="font-bold mb-2">Key Issue:</p>
                                <p>
                                    Collaboration at the <strong>base</strong> is <strong>forced by necessity</strong>, while at the <strong>top</strong>, it is <strong>driven by strategic vision and shared power</strong>
                                </p>
                            </div>

                            {/* Final Thoughts */}
                            <div className="bg-green-50 p-8 rounded-xl">
                                <p>
                                    Because in our old dying world order we were adopting this Pyramid view of energy circulation. Yet, one should attempt to implement a Circular model, where the resources flow back into the group rather than concentrating at the top.
                                </p>
                                <p className="mt-4">
                                    The oracle suggests that solutions may include the DAO model, where a digital-first structure where contributions dictate ownership and influence.
                                </p>
                            </div>
                        </div>
                    </div>
                </article>
            </div>
        </main>
    )
} 