import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Menu,
  X,
  ChevronRight,
  MessageSquare,
  Users,
  Shield,
  Zap,
} from "lucide-react";

const menuItems = [];

const LandingPage = () => {
  const [menuState, setMenuState] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-base-100">
      {/* Header */}
      <header>
        <nav
          data-state={menuState && "active"}
          className={`fixed z-20 w-full border-b transition-colors duration-150 ${
            scrolled
              ? "bg-base-100/80 backdrop-blur-xl border-base-300"
              : "bg-transparent border-transparent"
          }`}
        >
          <div className="mx-auto max-w-6xl px-6 transition-all duration-300">
            <div className="relative flex flex-wrap items-center justify-between gap-6 py-3 lg:gap-0 lg:py-4">
              <div className="flex w-full items-center justify-between gap-12 lg:w-auto">
                <Link
                  to="/"
                  aria-label="home"
                  className="flex items-center space-x-2"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                      <MessageSquare className="w-5 h-5 text-primary-content" />
                    </div>
                    <span className="text-xl font-bold text-base-content">
    Hive
                    </span>
                  </div>
                </Link>

                <button
                  onClick={() => setMenuState(!menuState)}
                  aria-label={menuState ? "Close Menu" : "Open Menu"}
                  className="relative z-20 -m-2.5 -mr-4 block cursor-pointer p-2.5 lg:hidden"
                >
                  <Menu
                    className={`m-auto size-6 duration-200 transition-all ${
                      menuState
                        ? "rotate-180 scale-0 opacity-0"
                        : "rotate-0 scale-100 opacity-100"
                    }`}
                  />
                  <X
                    className={`absolute inset-0 m-auto size-6 duration-200 transition-all ${
                      menuState
                        ? "rotate-0 scale-100 opacity-100"
                        : "-rotate-180 scale-0 opacity-0"
                    }`}
                  />
                </button>
              </div>

              <div
                className={`bg-base-100 mb-6 w-full flex-wrap items-center justify-end space-y-8 rounded-3xl border border-base-300 p-6 shadow-2xl md:flex-nowrap lg:m-0 lg:flex lg:w-fit lg:gap-6 lg:space-y-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:shadow-none ${
                  menuState ? "block lg:flex" : "hidden lg:flex"
                }`}
              >
                <div className="flex w-full flex-col space-y-3 sm:flex-row sm:gap-3 sm:space-y-0 md:w-fit">
                  <Link to="/login" className="btn btn-outline btn-sm">
                    Login
                  </Link>
                  <Link to="/signup" className="btn btn-primary btn-sm">
                    Sign Up
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="overflow-hidden">
        {/* Background Elements */}
        <div
          aria-hidden="true"
          className="absolute inset-0 isolate hidden contain-strict lg:block"
        >
          <div className="absolute left-0 top-0 w-96 h-96 -translate-y-48 -rotate-45 rounded-full bg-gradient-radial from-primary/10 via-primary/5 to-transparent" />
          <div className="absolute left-0 top-0 w-60 h-96 -rotate-45 rounded-full bg-gradient-radial from-secondary/8 via-secondary/4 to-transparent translate-x-20 -translate-y-32" />
          <div className="absolute left-0 top-0 w-60 h-96 -translate-y-48 -rotate-45 bg-gradient-radial from-accent/6 via-accent/3 to-transparent" />
        </div>

        {/* Hero Section */}
        <section>
          <div className="relative pt-24">
            <div className="absolute inset-0 -z-10 size-full bg-gradient-radial from-transparent via-transparent to-base-100"></div>
            <div className="mx-auto max-w-6xl px-6">
              <div className="sm:mx-auto lg:mr-auto lg:mt-0">
                <h1 className="mt-8 max-w-4xl text-balance text-4xl font-bold md:text-6xl lg:mt-16 text-base-content">
                  Connect, Chat, and Collaborate with{" "}
                  <span className="text-primary">Hive</span>
                </h1>

                <p className="mt-8 max-w-2xl text-pretty text-lg text-base-content/70">
                  Experience seamless real-time messaging with study rooms, file
                  sharing, and collaborative features. Built for modern
                  communication and teamwork.
                </p>

                <div className="mt-12 flex items-center gap-4 flex-wrap">
                  <Link to="/signup" className="btn btn-primary btn-lg px-8">
                    Get Started Free
                  </Link>
                  <Link to="/login" className="btn btn-ghost btn-lg px-8">
                    Sign In
                  </Link>
                </div>
              </div>
            </div>

            {/* Hero Image/Demo */}
            <div className="relative -mr-56 mt-8 overflow-hidden px-2 sm:mr-0 sm:mt-12 md:mt-20">
              <div
                aria-hidden="true"
                className="absolute inset-0 z-10 bg-gradient-to-b from-transparent from-35% to-base-100"
              />
              <div className="relative mx-auto max-w-7xl overflow-hidden rounded-2xl border border-base-300 bg-base-100 p-6 shadow-2xl">
                <div className="aspect-video relative rounded-2xl overflow-hidden">
                  <img
                    src="/la.png"
                    alt="Chat Application Demo"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 bg-base-200">
          <div className="mx-auto max-w-6xl px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-base-content mb-4">
                Powerful Features for Modern Communication
              </h2>
              <p className="text-lg text-base-content/70 max-w-2xl mx-auto">
                Everything you need for seamless team collaboration and
                communication
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="card bg-base-100 shadow-lg">
                <div className="card-body text-center">
                  <Users className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h3 className="card-title justify-center mb-2">
                    Study Rooms
                  </h3>
                  <p className="text-base-content/70">
                    Create dedicated spaces for focused collaboration and
                    learning
                  </p>
                </div>
              </div>

              <div className="card bg-base-100 shadow-lg">
                <div className="card-body text-center">
                  <Zap className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h3 className="card-title justify-center mb-2">
                    Real-time Chat
                  </h3>
                  <p className="text-base-content/70">
                    Instant messaging with typing indicators and message
                    reactions
                  </p>
                </div>
              </div>

              <div className="card bg-base-100 shadow-lg">
                <div className="card-body text-center">
                  <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h3 className="card-title justify-center mb-2">
                    Secure & Private
                  </h3>
                  <p className="text-base-content/70">
                    End-to-end encryption ensures your conversations stay
                    private
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default LandingPage;
