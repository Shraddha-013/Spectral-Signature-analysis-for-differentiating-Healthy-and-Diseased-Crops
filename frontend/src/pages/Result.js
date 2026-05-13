import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./result.css";

const PROJECT_NAME = "Spectral Signature Analysis for Differentiating Healthy and Diseased Crops System";
const CERTIFICATE_TITLE = "Crop Health Analysis Certificate";

const normalizeConfidence = (...values) => {
  for (const value of values) {
    const numericValue = Number(value);

    if (!Number.isFinite(numericValue)) {
      continue;
    }

    const percentValue = numericValue <= 1 ? numericValue * 100 : numericValue;

    return Math.min(100, Math.max(0, percentValue));
  }

  return 0;
};

const formatLabel = (value) => {
  if (!value) {
    return "Unknown";
  }

  return String(value)
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const formatPercent = (value) => `${parseFloat(value.toFixed(2))}%`;

const escapePdfText = (value) =>
  String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/\r?\n/g, " ");

const wrapPdfText = (text, maxChars = 72) => {
  const words = String(text ?? "").split(/\s+/).filter(Boolean);
  const lines = [];
  let currentLine = "";

  words.forEach((word) => {
    const nextLine = currentLine ? `${currentLine} ${word}` : word;

    if (nextLine.length > maxChars) {
      if (currentLine) {
        lines.push(currentLine);
      }
      currentLine = word;
      return;
    }

    currentLine = nextLine;
  });

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines.length > 0 ? lines : [""];
};

const measureWrappedTextHeight = (text, maxChars = 72, lineGap = 15) =>
  wrapPdfText(text, maxChars).length * lineGap;

const buildPdfDocument = ({
  crop,
  disease,
  confidencePercent,
  accuracyStatus,
  timestamp,
  diseaseInfo,
  treatment,
  prevention
}) => {
  const pageWidth = 595;
  const pageHeight = 842;
  const margin = 42;
  const contentWidth = pageWidth - margin * 2;
  const lineHeight = 15;
  const footerY = 34;
  const contentTop = pageHeight - 118;
  const contentBottom = 86;
  const pages = [];
  let currentPage = [];
  let cursorY = contentTop;

  const buildTextCommands = (text, x, y, size = 12, color = "0 0 0", font = "F1") => [
    "BT",
    `/${font} ${size} Tf`,
    `${color} rg`,
    `1 0 0 1 ${x} ${y} Tm`,
    `(${escapePdfText(text)}) Tj`,
    "ET"
  ];

  const addCommands = (commands) => {
    currentPage.push(...commands);
  };

  const drawText = (text, x, y, size = 12, color = "0 0 0", font = "F1") => {
    addCommands(buildTextCommands(text, x, y, size, color, font));
  };

  const startNewPage = () => {
    currentPage = [];
    pages.push(currentPage);
    cursorY = contentTop;
    const headerLines = wrapPdfText(PROJECT_NAME, 44).slice(0, 2);

    currentPage.push("0.95 0.98 0.96 rg");
    currentPage.push(`0 0 ${pageWidth} ${pageHeight} re f`);
    currentPage.push("0.16 0.36 0.2 RG");
    currentPage.push("1.4 w");
    currentPage.push(`${margin - 12} ${margin - 12} ${pageWidth - (margin - 12) * 2} ${pageHeight - (margin - 12) * 2} re S`);
    currentPage.push("0.84 0.91 0.85 RG");
    currentPage.push("0.8 w");
    currentPage.push(`${margin - 4} ${margin - 4} ${pageWidth - (margin - 4) * 2} ${pageHeight - (margin - 4) * 2} re S`);

    currentPage.push("0.16 0.38 0.23 rg");
    currentPage.push(`${margin - 4} ${pageHeight - 82} ${pageWidth - (margin - 4) * 2} 48 re f`);
    currentPage.push("0.9 0.95 0.91 rg");
    currentPage.push(`${margin - 4} ${pageHeight - 88} ${pageWidth - (margin - 4) * 2} 6 re f`);
    currentPage.push("0.9 0.95 0.91 rg");
    currentPage.push(`${margin - 4} ${footerY - 6} ${pageWidth - (margin - 4) * 2} 26 re f`);

    headerLines.forEach((line, index) => {
      drawText(line, margin + 12, pageHeight - 52 - index * 10, 8, "1 1 1", "F2");
    });
    drawText(CERTIFICATE_TITLE, margin + 12, pageHeight - 74, 12, "1 1 1", "F2");
  };

  const ensureSpace = (requiredHeight) => {
    if (cursorY - requiredHeight < contentBottom) {
      startNewPage();
    }
  };

  const drawWrappedText = (text, x, size = 12, color = "0.2 0.2 0.2", maxChars = 74) => {
    const lines = wrapPdfText(text, maxChars);
    lines.forEach((line) => {
      ensureSpace(lineHeight);
      drawText(line, x, cursorY, size, color);
      cursorY -= lineHeight;
    });
  };

  const drawCard = (x, y, width, height, fillColor = "1 1 1", borderColor = "0.78 0.88 0.8") => {
    currentPage.push(`${fillColor} rg`);
    currentPage.push(`${x} ${y - height} ${width} ${height} re f`);
    currentPage.push(`${borderColor} RG`);
    currentPage.push("1 w");
    currentPage.push(`${x} ${y - height} ${width} ${height} re S`);
  };

  const drawSummaryCard = (label, value, x, y, width, accent = "0.78 0.88 0.8", fill = "1 1 1") => {
    const labelY = y - 16;
    const valueLines = wrapPdfText(value, 26);
    const valueHeight = Math.max(1, valueLines.length) * 14;
    const cardHeight = 34 + valueHeight;

    drawCard(x, y, width, cardHeight, fill, accent);
    drawText(label, x + 12, labelY, 9, "0.38 0.41 0.39", "F2");

    valueLines.forEach((line, index) => {
      drawText(line, x + 12, y - 34 - index * 14, 12, "0.13 0.24 0.17", "F2");
    });

    return cardHeight;
  };

  const drawSectionTitle = (title, accentColor = "0.18 0.49 0.2") => {
    ensureSpace(40);
    cursorY -= 8;
    currentPage.push(`${accentColor} rg`);
    currentPage.push(`${margin} ${cursorY - 8} ${contentWidth} 26 re f`);
    drawText(title, margin + 14, cursorY, 13, "1 1 1", "F2");
    cursorY -= 34;
  };

  const drawBulletList = (items, bulletColor = "0.18 0.49 0.2") => {
    items.forEach((item) => {
      const wrappedLines = wrapPdfText(item, 68);
      ensureSpace(wrappedLines.length * lineHeight + 18);
      currentPage.push("1 1 1 rg");
      currentPage.push(`${margin} ${cursorY - wrappedLines.length * lineHeight - 8} ${contentWidth} ${wrappedLines.length * lineHeight + 12} re f`);
      currentPage.push("0.9 0.93 0.9 RG");
      currentPage.push("0.8 w");
      currentPage.push(`${margin} ${cursorY - wrappedLines.length * lineHeight - 8} ${contentWidth} ${wrappedLines.length * lineHeight + 12} re S`);
      drawText("-", margin + 10, cursorY - 2, 14, bulletColor, "F2");
      drawText(wrappedLines[0], margin + 28, cursorY - 2, 11, "0.22 0.22 0.22");
      cursorY -= lineHeight;

      wrappedLines.slice(1).forEach((line) => {
        ensureSpace(lineHeight);
        drawText(line, margin + 28, cursorY - 2, 11, "0.22 0.22 0.22");
        cursorY -= lineHeight;
      });

      cursorY -= 9;
    });
  };

  const drawParagraphCard = (title, text, accentColor, maxChars = 76) => {
    const titleHeight = 18;
    const bodyHeight = measureWrappedTextHeight(text, maxChars, 15);
    const cardHeight = 20 + titleHeight + bodyHeight;

    ensureSpace(cardHeight + 8);
    drawCard(margin, cursorY, contentWidth, cardHeight, "1 1 1", accentColor);
    drawText(title, margin + 14, cursorY - 18, 12, accentColor, "F2");

    let textY = cursorY - 38;
    wrapPdfText(text, maxChars).forEach((line) => {
      drawText(line, margin + 14, textY, 11, "0.22 0.22 0.22");
      textY -= 15;
    });

    cursorY -= cardHeight + 10;
  };

  startNewPage();

  drawText("Crop Health Certificate", margin, cursorY, 25, "0.11 0.25 0.14", "F2");
  cursorY -= 24;
  drawWrappedText(
    `This certificate summarizes the latest crop disease analysis, treatment plan, and prevention guidance generated by the ${PROJECT_NAME}.`,
    margin,
    11,
    "0.35 0.35 0.35",
    78
  );
  cursorY -= 16;

  ensureSpace(180);
  currentPage.push("0.95 0.98 0.96 rg");
  currentPage.push(`${margin} ${cursorY - 154} ${contentWidth} 160 re f`);
  currentPage.push("0.72 0.84 0.74 RG");
  currentPage.push("1 w");
  currentPage.push(`${margin} ${cursorY - 154} ${contentWidth} 160 re S`);
  drawText("Analysis Summary", margin + 16, cursorY - 18, 12, "0.15 0.32 0.18", "F2");

  const summaryTopY = cursorY - 34;
  const summaryWidth = (contentWidth - 18) / 2;
  const leftX = margin + 12;
  const rightX = leftX + summaryWidth + 18;
  const topLeftHeight = drawSummaryCard("Crop", crop, leftX, summaryTopY, summaryWidth, "0.75 0.86 0.77", "0.99 1 0.99");
  const topRightHeight = drawSummaryCard("Disease", disease, rightX, summaryTopY, summaryWidth, "0.95 0.82 0.78", "1 0.99 0.98");
  const secondRowTop = summaryTopY - Math.max(topLeftHeight, topRightHeight) - 14;
  const bottomLeftHeight = drawSummaryCard("Confidence", formatPercent(confidencePercent), leftX, secondRowTop, summaryWidth, "0.8 0.88 0.97", "0.98 0.99 1");
  const bottomRightHeight = drawSummaryCard("Status", accuracyStatus, rightX, secondRowTop, summaryWidth, "0.81 0.9 0.82", "0.98 1 0.98");
  const summaryHeight = 48 + Math.max(topLeftHeight, topRightHeight) + Math.max(bottomLeftHeight, bottomRightHeight) + 22;
  cursorY -= Math.max(summaryHeight, 160);

  if (timestamp) {
    drawText(
      `Analysed on ${new Date(timestamp).toLocaleString()}`,
      margin,
      cursorY,
      10,
      "0.4 0.4 0.4"
    );
    cursorY -= 24;
  }

  drawSectionTitle("Disease Information");

  const overviewLines = [
    `Detected disease: ${disease}`,
    diseaseInfo.severity ? `Severity: ${diseaseInfo.severity}` : null,
    diseaseInfo.yield_impact ? `Yield impact: ${diseaseInfo.yield_impact}` : null,
    diseaseInfo.frequency ? `Recommended frequency: ${diseaseInfo.frequency}` : null
  ].filter(Boolean);
  drawBulletList(overviewLines, "0.95 0.6 0.0");

  if (Array.isArray(diseaseInfo.symptoms) && diseaseInfo.symptoms.length > 0) {
    cursorY -= 6;
    drawText("Symptoms", margin, cursorY, 12, "0.95 0.6 0.0", "F2");
    cursorY -= 20;
    drawBulletList(diseaseInfo.symptoms, "0.95 0.6 0.0");
  }

  if (diseaseInfo.causes) {
    drawParagraphCard("Cause", diseaseInfo.causes, "0.95 0.6 0.0", 76);
  }

  if (diseaseInfo.optimal_conditions) {
    drawParagraphCard(
      "Favorable Conditions",
      diseaseInfo.optimal_conditions,
      "0.95 0.6 0.0",
      76
    );
  }

  if (treatment.length > 0) {
    cursorY -= 8;
    drawSectionTitle("Treatment Plan", "0.1 0.46 0.82");

    treatment.forEach((group, index) => {
      const title = group.type || `Method ${index + 1}`;
      ensureSpace(22);
      drawText(title, margin, cursorY, 12, "0.1 0.46 0.82", "F2");
      cursorY -= 20;
      drawBulletList(group.methods || [], "0.1 0.46 0.82");
      cursorY -= 4;
    });
  }

  if (prevention.length > 0) {
    cursorY -= 8;
    drawSectionTitle("Prevention Guidance", "0.22 0.56 0.24");
    drawBulletList(prevention, "0.22 0.56 0.24");
  }

  ensureSpace(40);
  cursorY -= 6;
  drawWrappedText(
    "This document is generated for informational support. For severe cases, confirm the diagnosis with an agricultural expert before applying field-wide treatment.",
    margin,
    10,
    "0.45 0.45 0.45",
    76
  );

  pages.forEach((pageCommands, index) => {
    const footerLines = wrapPdfText(PROJECT_NAME, 44).slice(0, 2);
    footerLines.forEach((line, lineIndex) => {
      pageCommands.push(
        ...buildTextCommands(line, margin + 10, footerY + 9 - lineIndex * 8, 6.5, "0.32 0.32 0.32", "F2")
      );
    });
    pageCommands.push(
      ...buildTextCommands(`Page ${index + 1} of ${pages.length}`, pageWidth - margin - 72, footerY + 9, 8, "0.32 0.32 0.32", "F2")
    );
  });

  const objects = [];
  objects.push("<< /Type /Catalog /Pages 2 0 R >>");
  objects.push(`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, index) => `${3 + index} 0 R`).join(" ")}] >>`);

  const pageObjectIds = [];
  const contentObjectIds = [];

  pages.forEach((_, index) => {
    const pageObjectId = 3 + index;
    const contentObjectId = 3 + pages.length + index;
    pageObjectIds.push(pageObjectId);
    contentObjectIds.push(contentObjectId);
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${3 + pages.length * 2} 0 R /F2 ${4 + pages.length * 2} 0 R >> >> /Contents ${contentObjectId} 0 R >>`);
  });

  pages.forEach((commands) => {
    const stream = commands.join("\n");
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  });

  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";

  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return pdf;
};

function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const [expandedSection, setExpandedSection] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (location.state?.result) {
      setResult(location.state.result);
      return;
    }

    const storedResult = localStorage.getItem("result");

    if (!storedResult) {
      setResult(null);
      return;
    }

    try {
      setResult(JSON.parse(storedResult));
    } catch (error) {
      console.error("Failed to parse stored result:", error);
      localStorage.removeItem("result");
      setResult(null);
    }
  }, [location.state]);

  const prediction = result?.prediction || result?.top_prediction || {};
  const diseaseInfo = result?.disease_info || {};
  const treatment = Array.isArray(result?.treatment) ? result.treatment : [];
  const prevention = Array.isArray(result?.prevention) ? result.prevention : [];
  const allPredictions = Array.isArray(result?.all_predictions)
    ? result.all_predictions
    : [];
  const visualizations = result?.visualizations || {};
  const image = result?.image || null;
  const timestamp = result?.timestamp || null;
  const cropMismatch = Boolean(result?.crop_mismatch);
  const resultMessage = result?.message || "";
  const accuracyStatus =
    typeof result?.accuracy_status === "string"
      ? result.accuracy_status.toUpperCase()
      : "MEDIUM";

  const confidencePercent = normalizeConfidence(
    prediction.confidence_percentage,
    result?.confidence_percentage,
    prediction.confidence,
    result?.confidence
  );

  const crop = formatLabel(prediction.crop || diseaseInfo.crop);
  const disease = prediction.disease || diseaseInfo.disease_name || "Unknown";
  const isHealthy = disease.toLowerCase() === "healthy";
  const hasPrediction = Boolean(prediction.crop || prediction.disease);
  const hasVisualizations = Object.values(visualizations).some(Boolean);
  const statusClass = accuracyStatus.toLowerCase();

  const handleExportCertificate = () => {
    const pdfContent = buildPdfDocument({
      crop,
      disease,
      confidencePercent,
      accuracyStatus,
      timestamp,
      diseaseInfo,
      treatment,
      prevention
    });

    const pdfBlob = new Blob([pdfContent], { type: "application/pdf" });
    const downloadUrl = URL.createObjectURL(pdfBlob);
    const safeCrop = crop.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const safeDisease = String(disease).toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const downloadLink = document.createElement("a");

    downloadLink.href = downloadUrl;
    downloadLink.download = `${safeCrop || "crop"}-${safeDisease || "disease"}-certificate.pdf`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(downloadUrl);
  };

  if (!hasPrediction) {
    return (
      <div className="result-container">
        <div className="result-card">
          <h2 className="result-title">No Result Found</h2>
          <p>Upload a crop image to see the latest detection result.</p>
          <div className="result-buttons">
            <button
              className="upload-btn"
              onClick={() => navigate("/upload")}
              type="button"
            >
              Upload Image
            </button>
            <button
              className="dashboard-btn"
              onClick={() => navigate("/dashboard")}
              type="button"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="result-container">
      <div className="result-card">
        <h2 className="result-title">{PROJECT_NAME}</h2>

        <div className={`status-badge status-${statusClass}`}>
          {accuracyStatus} ACCURACY
        </div>

        {image && (
          <div className="image-section">
            <img src={image} alt="Uploaded crop" className="result-image" />
          </div>
        )}

        {cropMismatch && (
          <div className="crop-mismatch-alert">
            <h3>Selected Crop Does Not Match</h3>
            <p>
              {resultMessage ||
                "This image does not seem to match the selected crop. Please select the correct crop type and try again."}
            </p>
            {result?.detected_crop && (
              <p>
                Model detected: {formatLabel(result.detected_crop)}. Selected:{" "}
                {formatLabel(result.selected_crop)}.
              </p>
            )}
          </div>
        )}

        <div className="prediction-section">
          <div className="prediction-row">
            <div className="prediction-item">
              <label>Crop Type:</label>
              <span className="prediction-value">{crop}</span>
            </div>
            <div className="prediction-item">
              <label>Disease Detected:</label>
              <span
                className={`prediction-value ${
                  isHealthy ? "healthy" : "diseased"
                }`}
              >
                {disease}
              </span>
            </div>
          </div>
          {timestamp && (
            <p className="result-timestamp">
              Analysed on {new Date(timestamp).toLocaleString()}
            </p>
          )}
        </div>

        <div className="accuracy-section">
          <h3>Confidence Score</h3>
          <div className="confidence-display">
            <div className="confidence-value">
              {formatPercent(confidencePercent)}
            </div>
            <p>Model confidence</p>
          </div>
          <div className="progress-bar-container">
            <div
              className="progress-bar-fill"
              style={{ width: `${confidencePercent}%` }}
            />
          </div>

          {allPredictions.length > 0 && (
            <div className="accuracy-details">
              {allPredictions.map((item, index) => (
                <div className="detail-item" key={`${item.crop}-${item.disease}-${index}`}>
                  <span>
                    {index + 1}. {formatLabel(item.crop)} -{" "}
                    {item.disease || "Unknown"}
                  </span>
                  <span className="detail-value">
                    {formatPercent(
                      normalizeConfidence(
                        item.confidence_percentage,
                        item.confidence
                      )
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {Object.keys(diseaseInfo).length > 0 && (
          <div className="disease-info-section">
            <h3>Disease Information</h3>
            <div className="info-grid">
              {diseaseInfo.disease_name && (
                <div className="info-item">
                  <label>Disease:</label>
                  <span>{diseaseInfo.disease_name}</span>
                </div>
              )}
              {diseaseInfo.severity && (
                <div className="info-item">
                  <label>Severity:</label>
                  <span>{diseaseInfo.severity}</span>
                </div>
              )}
              {diseaseInfo.yield_impact && (
                <div className="info-item">
                  <label>Yield Impact:</label>
                  <span>{diseaseInfo.yield_impact}</span>
                </div>
              )}
              {diseaseInfo.frequency && (
                <div className="info-item">
                  <label>Recommended Frequency:</label>
                  <span>{diseaseInfo.frequency}</span>
                </div>
              )}
            </div>

            {Array.isArray(diseaseInfo.symptoms) && diseaseInfo.symptoms.length > 0 && (
              <div className="symptoms-subsection">
                <h4>Symptoms</h4>
                <ul className="symptoms-list">
                  {diseaseInfo.symptoms.map((symptom, index) => (
                    <li key={`${symptom}-${index}`}>{symptom}</li>
                  ))}
                </ul>
              </div>
            )}

            {diseaseInfo.causes && (
              <div className="causes-subsection">
                <h4>Cause</h4>
                <p>{diseaseInfo.causes}</p>
              </div>
            )}

            {diseaseInfo.optimal_conditions && (
              <div className="conditions-subsection">
                <h4>Favorable Conditions</h4>
                <p>{diseaseInfo.optimal_conditions}</p>
              </div>
            )}
          </div>
        )}

        {hasVisualizations && (
          <div className="visualizations-section">
            <h3>Visualizations</h3>
            <div className="charts-grid">
              {visualizations.confidence_chart && (
                <div className="chart-container">
                  <h4>Confidence Chart</h4>
                  <img
                    className="chart-image"
                    src={`data:image/png;base64,${visualizations.confidence_chart}`}
                    alt="Confidence chart"
                  />
                </div>
              )}
              {visualizations.severity_gauge && (
                <div className="chart-container">
                  <h4>Severity Gauge</h4>
                  <img
                    className="chart-image"
                    src={`data:image/png;base64,${visualizations.severity_gauge}`}
                    alt="Severity gauge"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {treatment.length > 0 && (
          <div className="treatment-section">
            <h3>Treatment</h3>
            <div className="treatment-tabs">
              {treatment.map((item, index) => {
                const isExpanded = expandedSection === index;

                return (
                  <div className="treatment-method" key={`${item.type}-${index}`}>
                    <button
                      className="treatment-header"
                      onClick={() =>
                        setExpandedSection(isExpanded ? null : index)
                      }
                      type="button"
                    >
                      <h4>{item.type || `Method ${index + 1}`}</h4>
                      <span className="expand-icon">
                        {isExpanded ? "Hide" : "Show"}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="treatment-content">
                        <ul className="methods-list">
                          {(item.methods || []).map((method, methodIndex) => (
                            <li key={`${method}-${methodIndex}`}>{method}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {prevention.length > 0 && (
          <div className="prevention-section">
            <h3>Prevention</h3>
            <div className="prevention-list">
              <ul className="prevention-items">
                {prevention.map((item, index) => (
                  <li key={`${item}-${index}`}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="result-buttons">
          <button
            className="export-btn"
            onClick={handleExportCertificate}
            type="button"
          >
            Export Certificate PDF
          </button>
          <button
            className="upload-btn"
            onClick={() => navigate("/upload")}
            type="button"
          >
            Upload Another
          </button>
          <button
            className="dashboard-btn"
            onClick={() => navigate("/dashboard")}
            type="button"
          >
            Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

export default Result;
