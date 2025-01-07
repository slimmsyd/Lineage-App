export default function Article() {
    return (
        <article className="max-w-3xl mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-6">
                Invoice Magi: Simplifying Business Billing
            </h1>

            <div className="prose prose-lg">
                <section className="mb-8">
                    <p>
                        Welcome back! I'm excited for this deep dive into something that could help many people, especially small business owners and freelancers dealing with billing headaches.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">What is Invoice Magi?</h2>
                    <p>
                        Invoice Magi tackles a common problem that every small business owner and freelancer faces: administrative paperwork. As Henry David Thoreau said, "Our life is frittered away by detail. Simplify! Simplify!" That's exactly what Invoice Magi aims to do.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">Key Features</h2>
                    <ul className="list-disc pl-6 space-y-2">
                        <li>Stripe integration for seamless payment processing</li>
                        <li>Automated invoice creation and management</li>
                        <li>Professional proposal generation</li>
                        <li>Payment plan and subscription handling</li>
                        <li>Automated payment reminders</li>
                        <li>Centralized dashboard for client management</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">Pricing</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="border p-4 rounded-lg">
                            <h3 className="font-semibold mb-2">Standard Plan</h3>
                            <p className="text-xl mb-2">$9.99/month</p>
                            <p>Includes core features like automatic invoice creation and payment links</p>
                        </div>
                        <div className="border p-4 rounded-lg">
                            <h3 className="font-semibold mb-2">Premium Plan</h3>
                            <p className="text-xl mb-2">$15.99/month</p>
                            <p>Additional features including auto-generated proposals</p>
                        </div>
                    </div>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">Benefits</h2>
                    <ul className="list-disc pl-6 space-y-2">
                        <li>Save time on administrative tasks</li>
                        <li>Reduce billing headaches</li>
                        <li>Improve client relationships</li>
                        <li>Professional appearance</li>
                        <li>Streamlined communication</li>
                    </ul>
                </section>
            </div>
        </article>
    );
}