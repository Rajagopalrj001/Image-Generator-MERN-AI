import React, { useState } from "react";
import styled from "styled-components";
import SettingsOutlined from "@mui/icons-material/SettingsOutlined";
import ContentCopyRounded from "@mui/icons-material/ContentCopyRounded";
import CheckRounded from "@mui/icons-material/CheckRounded";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import OpenInNewRounded from "@mui/icons-material/OpenInNewRounded";

const FREE_MODELS = [
  { id: "flux-1-schnell", name: "FLUX.1 Schnell" },
  { id: "flux-2-klein", name: "FLUX.2 Klein 4B (Img2Img)" },
  { id: "lucid-origin", name: "Leonardo Lucid Origin" },
];

const Page = styled.main`
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding: clamp(16px, 3vw, 32px) clamp(12px, 3.2vw, 36px) clamp(36px, 5vw, 64px);
  display: flex;
  flex-direction: column;
  gap: clamp(16px, 2.5vw, 24px);
`;

const Header = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
`;

const HeaderText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;

  h1 {
    margin: 0;
    font-size: 28px;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: #0f172a;
  }

  p {
    margin: 0;
    font-size: 14px;
    color: #475569;
  }
`;

const GithubLink = styled.a`
  height: 36px;
  padding: 0 14px;
  border-radius: 10px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  color: #0f172a;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;

  &:hover {
    background: #f8fafc;
    border-color: #94a3b8;
  }
`;

const Columns = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 22px;
  align-items: start;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const Card = styled.section`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  padding: clamp(16px, 2.5vw, 24px);
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.04);
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const CardHead = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;

  h2 {
    margin: 0;
    font-size: 17px;
    font-weight: 700;
    color: #0f172a;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  p {
    margin: 0;
    font-size: 13px;
    color: #64748b;
  }
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 7px;

  label {
    font-size: 12.5px;
    font-weight: 600;
    color: #334155;
  }

  input,
  select {
    height: 42px;
    padding: 0 14px;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    color: #0f172a;
    font-family: inherit;
    font-size: 14px;
    outline: none;

    &:focus {
      border-color: #f97316;
      background: #ffffff;
    }
  }
`;

const ClearBtn = styled.button`
  height: 40px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #334155;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  cursor: pointer;

  &:hover {
    background: #fef2f2;
    border-color: #fecaca;
    color: #b91c1c;
  }
`;

const GuideStep = styled.div`
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 15px;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 8px;

  strong {
    font-size: 13.5px;
    color: #0f172a;
  }

  p {
    margin: 0;
    font-size: 12.5px;
    color: #64748b;
  }
`;

const CodeLine = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  font-family: "Consolas", monospace;
  font-size: 12px;
  color: #1e293b;
  overflow-x: auto;

  code {
    white-space: pre;
    overflow-x: auto;
  }

  @media (max-width: 480px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const CopySnippetBtn = styled.button`
  flex-shrink: 0;
  height: 28px;
  padding: 0 10px;
  border-radius: 7px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #334155;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;

  &:hover {
    border-color: #f97316;
    color: #ea580c;
  }
`;

const SettingsPage = ({
  authorName,
  onSaveCreator,
  selectedModel,
  onSelectModel,
  likedCount,
  onClearLikes,
}) => {
  const [copied, setCopied] = useState("");

  const copySnippet = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(""), 1500);
  };

  return (
    <Page>
      <Header>
        <HeaderText>
          <h1>Settings</h1>
          <p>Manage local preferences or self-host your own copy.</p>
        </HeaderText>

        <GithubLink
          href="https://github.com/Rajagopalrj001/Image-Generator-MERN-AI"
          target="_blank"
          rel="noreferrer"
        >
          View on GitHub
          <OpenInNewRounded style={{ fontSize: 15 }} />
        </GithubLink>
      </Header>

      <Columns>
        <Card>
          <CardHead>
            <h2>
              <SettingsOutlined style={{ fontSize: 20, color: "#EA580C" }} />
              Preferences
            </h2>
            <p>Saved in your browser only.</p>
          </CardHead>

          <Field>
            <label htmlFor="pref-creator">Creator Name</label>
            <input
              id="pref-creator"
              type="text"
              spellCheck={false}
              value={authorName}
              onChange={(e) => onSaveCreator?.(e.target.value)}
              placeholder="ZeroKey Creator"
            />
          </Field>

          <Field>
            <label htmlFor="pref-model">Default Image Model</label>
            <select
              id="pref-model"
              value={selectedModel}
              onChange={(e) => onSelectModel?.(e.target.value)}
            >
              {FREE_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </Field>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
              paddingTop: 8,
              borderTop: "1px solid #f1f5f9",
            }}
          >
            <ClearBtn type="button" onClick={onClearLikes}>
              <DeleteOutlineRounded style={{ fontSize: 17 }} />
              Clear Saved Likes ({likedCount})
            </ClearBtn>
          </div>
        </Card>

        <Card>
          <CardHead>
            <h2>Self-Host Guide</h2>
            <p>Add these free API keys to run your own instance.</p>
          </CardHead>

          <GuideStep>
            <strong>1. Cloudflare Workers AI</strong>
            <p>Get a free token in Cloudflare Dashboard under Workers AI.</p>
            <CodeLine>
              <code>
                CLOUDFLARE_ACCOUNT_ID="your_account_id"{"\n"}
                CLOUDFLARE_API_KEY="your_cf_token"
              </code>
              <CopySnippetBtn
                type="button"
                onClick={() =>
                  copySnippet(
                    "cf",
                    'CLOUDFLARE_ACCOUNT_ID="your_account_id"\nCLOUDFLARE_API_KEY="your_cf_token"'
                  )
                }
              >
                {copied === "cf" ? (
                  <CheckRounded style={{ fontSize: 14 }} />
                ) : (
                  <ContentCopyRounded style={{ fontSize: 14 }} />
                )}
                {copied === "cf" ? "Copied" : "Copy"}
              </CopySnippetBtn>
            </CodeLine>
          </GuideStep>

          <GuideStep>
            <strong>2. Groq (Chat &amp; Prompt Enhancer)</strong>
            <p>Create a free API key at console.groq.com.</p>
            <CodeLine>
              <code>GROQ_API_KEY="your_groq_key"</code>
              <CopySnippetBtn
                type="button"
                onClick={() =>
                  copySnippet("groq", 'GROQ_API_KEY="your_groq_key"')
                }
              >
                {copied === "groq" ? (
                  <CheckRounded style={{ fontSize: 14 }} />
                ) : (
                  <ContentCopyRounded style={{ fontSize: 14 }} />
                )}
                {copied === "groq" ? "Copied" : "Copy"}
              </CopySnippetBtn>
            </CodeLine>
          </GuideStep>

          <GuideStep>
            <strong>3. Cloudinary (Gallery Storage)</strong>
            <p>Copy your free Cloud Name, API Key, and API Secret.</p>
            <CodeLine>
              <code>
                CLOUDINARY_CLOUD_NAME="your_cloud"{"\n"}
                CLOUDINARY_API_KEY="your_key"{"\n"}
                CLOUDINARY_API_SECRET="your_secret"
              </code>
              <CopySnippetBtn
                type="button"
                onClick={() =>
                  copySnippet(
                    "cl",
                    'CLOUDINARY_CLOUD_NAME="your_cloud"\nCLOUDINARY_API_KEY="your_key"\nCLOUDINARY_API_SECRET="your_secret"'
                  )
                }
              >
                {copied === "cl" ? (
                  <CheckRounded style={{ fontSize: 14 }} />
                ) : (
                  <ContentCopyRounded style={{ fontSize: 14 }} />
                )}
                {copied === "cl" ? "Copied" : "Copy"}
              </CopySnippetBtn>
            </CodeLine>
          </GuideStep>
        </Card>
      </Columns>
    </Page>
  );
};

export default SettingsPage;
