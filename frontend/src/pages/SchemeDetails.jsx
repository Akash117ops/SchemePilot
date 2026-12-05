
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  IndianRupee,
  Info,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { getSchemeById } from "../services/api";
import Navbar from "../components/Navbar";

const formatCriteria = (value) => {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ""
  ) {
    return "Not specified";
  }

  return value;
};

const getSafeExternalUrl = (value) => {
  if (!value || typeof value !== "string") {
    return null;
  }

  try {
    const url = new URL(value.trim());

    if (!["http:", "https:"].includes(url.protocol)) {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
};

function SchemeDetails() {
  const { schemeId } = useParams();

  const [scheme, setScheme] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    const loadScheme = async () => {
      try {
        setIsLoading(true);
        setError("");
        setScheme(null);

        const data = await getSchemeById(schemeId);

        if (isActive) {
          setScheme(data);
        }
      } catch (err) {
        if (isActive) {
          setScheme(null);
          setError(
            err.message || "Unable to load scheme details."
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadScheme();

    return () => {
      isActive = false;
    };
  }, [schemeId]);

  if (isLoading) {
    return (
      <div className="scheme-details-loading">
        <Navbar />

        <div
          className="scheme-details-loading-content"
          role="status"
          aria-live="polite"
        >
          <div className="protected-loading-spinner" />
          <p>Loading scheme details...</p>
        </div>
      </div>
    );
  }

  if (error || !scheme) {
    return (
      <div className="scheme-details-page">
        <Navbar />

        <main className="scheme-details-content">
          <div className="scheme-details-error">
            <Info size={30} />

            <h2>Unable to load scheme</h2>

            <p>
              {error ||
                "The requested scheme could not be found."}
            </p>

            <Link
              to="/schemes"
              className="sp-button sp-button-primary"
            >
              Back to schemes
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const incomeLimit =
    scheme.income_limit !== null &&
    scheme.income_limit !== undefined
      ? `₹${Number(scheme.income_limit).toLocaleString("en-IN")}`
      : "Not specified";

  const minAge = scheme.min_age;
  const maxAge = scheme.max_age;

  let ageCriteria = "Not specified";

  if (minAge != null && maxAge != null) {
    ageCriteria = `${minAge} – ${maxAge} years`;
  } else if (minAge != null) {
    ageCriteria = `${minAge} years and above`;
  } else if (maxAge != null) {
    ageCriteria = `Up to ${maxAge} years`;
  }

  const requiredDocuments =
    typeof scheme.required_documents === "string"
      ? scheme.required_documents
          .split(/\r?\n|,\s*/)
          .map((document) => document.trim())
          .filter(Boolean)
      : [];

  const applicationUrl = getSafeExternalUrl(
    scheme.application_link
  );

  const officialUrl = getSafeExternalUrl(
    scheme.official_website
  );

  return (
    <div className="scheme-details-page">
      <Navbar />

      <main className="scheme-details-content">
        <motion.section
          className="scheme-details-hero"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="scheme-details-hero-icon">
            <Sparkles size={28} />
          </div>

          <div className="scheme-details-hero-content">
            <div className="scheme-details-badge">
              <CheckCircle2 size={15} />
              Scheme details
            </div>

            <h1>{scheme.name || "Untitled Scheme"}</h1>

            <p>
              {scheme.description ||
                "No description available for this scheme."}
            </p>
          </div>
        </motion.section>

        <div className="scheme-details-grid">
          <motion.div
            className="scheme-details-main"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
          >
            <section className="scheme-details-card">
              <div className="scheme-details-section-heading">
                <div className="scheme-details-section-icon">
                  <CheckCircle2 size={19} />
                </div>

                <div>
                  <h2>Benefits</h2>
                  <p>What this scheme provides</p>
                </div>
              </div>

              <div className="scheme-details-section-content">
                <p>
                  {scheme.benefits ||
                    "Benefit information is not available."}
                </p>
              </div>
            </section>

            <section className="scheme-details-card">
              <div className="scheme-details-section-heading">
                <div className="scheme-details-section-icon">
                  <FileText size={19} />
                </div>

                <div>
                  <h2>Required documents</h2>
                  <p>Documents you may need</p>
                </div>
              </div>

              <div className="scheme-details-documents">
                {requiredDocuments.length > 0 ? (
                  requiredDocuments.map((document, index) => (
                    <div
                      key={`${document}-${index}`}
                      className="scheme-document-item"
                    >
                      <CheckCircle2 size={16} />
                      <span>{document}</span>
                    </div>
                  ))
                ) : (
                  <p>No document information available.</p>
                )}
              </div>
            </section>

            <section className="scheme-details-card">
              <div className="scheme-details-section-heading">
                <div className="scheme-details-section-icon">
                  <ShieldCheck size={19} />
                </div>

                <div>
                  <h2>Eligibility criteria</h2>
                  <p>Requirements for this scheme</p>
                </div>
              </div>

              <div className="scheme-criteria-grid">
                <div className="scheme-criteria-item">
                  <span>Age</span>
                  <strong>{ageCriteria}</strong>
                </div>

                <div className="scheme-criteria-item">
                  <span>State</span>
                  <strong>{formatCriteria(scheme.state)}</strong>
                </div>

                <div className="scheme-criteria-item">
                  <span>Category</span>
                  <strong>{formatCriteria(scheme.category)}</strong>
                </div>

                <div className="scheme-criteria-item">
                  <span>Gender</span>
                  <strong>{formatCriteria(scheme.gender)}</strong>
                </div>

                <div className="scheme-criteria-item">
                  <span>Occupation</span>
                  <strong>{formatCriteria(scheme.occupation)}</strong>
                </div>

                <div className="scheme-criteria-item">
                  <span>Income limit</span>
                  <strong>{incomeLimit}</strong>
                </div>
              </div>
            </section>
          </motion.div>

          <motion.aside
            className="scheme-details-sidebar"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
          >
            <div className="scheme-details-action-card">
              <div className="scheme-details-action-icon">
                <Globe size={22} />
              </div>

              <h2>Ready to apply?</h2>

              <p>
                Visit the official scheme website or
                application portal to learn more and apply.
              </p>

              {applicationUrl && (
                <a
                  href={applicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="scheme-details-primary-button sp-button sp-button-primary"
                >
                  Apply / Learn more
                  <ExternalLink size={17} />
                </a>
              )}

              {officialUrl && (
                <a
                  href={officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="scheme-details-secondary-button sp-button sp-button-secondary"
                >
                  Official website
                  <ExternalLink size={16} />
                </a>
              )}

              {!applicationUrl && !officialUrl && (
                <p>
                  Application links are currently unavailable.
                </p>
              )}
            </div>

            <div className="scheme-details-info-card">
              <div className="scheme-info-row">
                <Users size={18} />

                <div>
                  <span>Scheme ID</span>
                  <strong>#{scheme.id}</strong>
                </div>
              </div>

              <div className="scheme-info-row">
                <IndianRupee size={18} />

                <div>
                  <span>Income limit</span>
                  <strong>{incomeLimit}</strong>
                </div>
              </div>

              <div className="scheme-info-row">
                <ShieldCheck size={18} />

                <div>
                  <span>Eligibility</span>
                  <strong>Review criteria above</strong>
                </div>
              </div>
            </div>

            <Link
              to="/eligibility"
              className="scheme-details-back-results sp-button sp-button-secondary"
            >
              <ArrowLeft size={16} />
              Check another profile
              <ArrowRight size={16} />
            </Link>
          </motion.aside>
        </div>
      </main>
    </div>
  );
}

export default SchemeDetails;
