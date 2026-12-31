import React, { useState } from "react";
import styled from "styled-components";
import AutoAwesomeRounded from "@mui/icons-material/AutoAwesomeRounded";
import ChatBubbleOutlineRounded from "@mui/icons-material/ChatBubbleOutlineRounded";
import GraphicEqRounded from "@mui/icons-material/GraphicEqRounded";
import TranslateRounded from "@mui/icons-material/TranslateRounded";
import LinkRounded from "@mui/icons-material/LinkRounded";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import CheckRounded from "@mui/icons-material/CheckRounded";
import SearchRounded from "@mui/icons-material/SearchRounded";

const Wrap = styled.main`
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding: clamp(24px, 4.5vw, 52px) clamp(14px, 3.2vw, 36px) clamp(36px, 5vw, 64px);
  display: flex;
  flex-direction: column;
  gap: clamp(28px, 4.5vw, 52px);
  flex: 1;
  justify-content: center;

  @media (max-width: 768px) {
    justify-content: flex-start;
  }
`;

const TopSplit = styled.section`
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1.08fr;
  gap: 44px;
  align-items: center;

  @media (max-width: 980px) {
    grid-template-columns: 1fr;
    gap: 28px;
  }
`;

const HeroCol = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
`;

const Eyebrow = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: #c2410c;
`;

const Title = styled.h1`
  margin: 0;
  font-size: clamp(36px, 5vw, 52px);
  font-weight: 800;
  letter-spacing: -0.035em;
  color: #0f172a;
  line-height: 1.06;

  span {
    background: linear-gradient(135deg, #f97316 0%, #fb7185 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
`;

const Subtitle = styled.p`
  margin: 0 0 8px 0;
  font-size: 15.5px;
  line-height: 1.55;
  color: #475569;
  max-width: 460px;
`;

const LaunchBar = styled.form`
  width: 100%;
  max-width: 500px;
  background: #ffffff;
  border: 1px solid #f1f5f9;
  border-radius: 999px;
  padding: 7px 7px 7px 18px;
  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.07);
  display: flex;
  align-items: center;
  gap: 10px;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;

  &:focus-within {
    border-color: rgba(249, 115, 22, 0.45);
    box-shadow: 0 14px 36px rgba(249, 115, 22, 0.12);
  }

  input {
    flex: 1;
    min-width: 0;
    border: none;
    outline: none;
    background: transparent;
    color: #0f172a;
    font-family: inherit;
    font-size: 14px;

    &::placeholder {
      color: #64748b;
    }
  }
  @media (max-width: 480px) {
    padding: 5px 5px 5px 14px;
    gap: 6px;

    input {
      font-size: 13px;
    }
  }
`;

const LaunchBtn = styled.button`
  height: 44px;
  padding: 0 22px;
  border-radius: 999px;
  border: none;
  background: linear-gradient(135deg, #f97316 0%, #fb7185 100%);
  color: #ffffff;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: 0 8px 18px rgba(249, 115, 22, 0.28);
  transition: transform 0.16s ease, filter 0.16s ease;

  &:hover {
    filter: brightness(1.06);
    transform: translateY(-1px);
  }

  @media (max-width: 480px) {
    height: 38px;
    padding: 0 15px;
    font-size: 13px;
  }
`;

const TrustRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 4px;
`;

const TrustChip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 13px;
  border-radius: 999px;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  color: #9a3412;
  font-size: 12px;
  font-weight: 600;
`;

/* Right Column: Stacked Active Tool Cards */
const CardsCol = styled.div`
  display: flex;
  flex-direction: column;
  gap: 18px;
`;

const LiveCard = styled.article`
  background: #ffffff;
  border: 1px solid #f1f5f9;
  border-radius: 20px;
  padding: clamp(16px, 2.5vw, 24px);
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.05);
  display: flex;
  flex-direction: column;
  gap: 14px;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    border-color: rgba(249, 115, 22, 0.35);
    box-shadow: 0 18px 40px rgba(15, 23, 42, 0.08);
  }
`;

const CardTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
`;

const AvailableBadge = styled.span`
  padding: 4px 11px;
  border-radius: 999px;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  color: #c2410c;
  font-size: 11.5px;
  font-weight: 600;
`;

const MetaPill = styled.span`
  padding: 4px 11px;
  border-radius: 999px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  color: #475569;
  font-size: 11.5px;
  font-weight: 500;
`;

const StudioSplit = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: flex-start;
  }
`;

const CardCopy = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;

  h2 {
    margin: 0;
    font-size: 19px;
    font-weight: 700;
    color: #0f172a;
  }

  p {
    margin: 0 0 6px 0;
    font-size: 13.5px;
    line-height: 1.5;
    color: #475569;
  }
`;

const ThumbStrip = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;

  @media (max-width: 600px) {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
  }
`;

const Thumb = styled.div`
  width: 72px;
  height: 72px;
  border-radius: 12px;
  overflow: hidden;
  background: linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%);
  border: 1px solid #f1f5f9;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  @media (max-width: 600px) {
    width: 100%;
    height: auto;
    aspect-ratio: 1 / 1;
  }
`;

const FilledBtn = styled.button`
  height: 38px;
  padding: 0 18px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(135deg, #f97316 0%, #fb7185 100%);
  color: #ffffff;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(249, 115, 22, 0.25);
  transition: transform 0.16s ease, filter 0.16s ease;

  &:hover {
    filter: brightness(1.06);
    transform: translateY(-1px);
  }
`;

const OutlineBtn = styled.button`
  height: 38px;
  padding: 0 18px;
  border-radius: 10px;
  border: 1.5px solid #fb923c;
  background: #ffffff;
  color: #ea580c;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: background 0.16s ease, transform 0.16s ease;

  &:hover {
    background: #fff7ed;
    transform: translateY(-1px);
  }
`;

const IconSquare = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  color: #ea580c;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

/* Bottom Section: Upcoming Tools */
const UpcomingSection = styled.section`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const SectionHeading = styled.h2`
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
`;

const UpcomingGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;

  @media (max-width: 820px) {
    grid-template-columns: 1fr;
  }
`;

const UpcomingCard = styled.div`
  background: #ffffff;
  border: 1px solid #f1f5f9;
  border-radius: 16px;
  padding: 18px 20px;
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.03);
  display: flex;
  flex-direction: column;
  gap: 10px;

  p {
    margin: 0;
    font-size: 13px;
    line-height: 1.5;
    color: #64748b;
  }
`;

const UpcomingTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
`;

const UpcomingTitle = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
`;

const SoonBadge = styled.span`
  padding: 3px 10px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #64748b;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
`;

const OverviewHome = ({ onTabChange, samplePhotos = [] }) => {
  const [quickPrompt, setQuickPrompt] = useState("");
  const thumbs = samplePhotos.slice(0, 3);

  const handleQuickLaunch = (e) => {
    e.preventDefault();
    const q = quickPrompt.trim().toLowerCase();
    const isChatIntent =
      /^(write|code|explain|debug|summarize|how|what|why|help|create a script|python|javascript)/.test(
        q
      );
    onTabChange?.(isChatIntent ? "chat" : "studio");
  };

  return (
    <Wrap>
      <TopSplit>
        <HeroCol>
          <Eyebrow>
            <AutoAwesomeRounded style={{ fontSize: 15 }} />
            All-in-One Creative Studio
          </Eyebrow>

          <Title>
            ZeroKey <span>Studio</span>
          </Title>

          <Subtitle>
            Free AI tools in one place. No login or signup needed.
          </Subtitle>

          <LaunchBar onSubmit={handleQuickLaunch}>
            <SearchRounded style={{ fontSize: 20, color: "#94A3B8" }} />
            <input
              type="text"
              value={quickPrompt}
              onChange={(e) => setQuickPrompt(e.target.value)}
              placeholder="What do you want to create today?"
              aria-label="Quick launch prompt"
            />
            <LaunchBtn type="submit">
              Launch
              <ArrowForwardRounded style={{ fontSize: 17 }} />
            </LaunchBtn>
          </LaunchBar>

          <TrustRow>
            <TrustChip>
              <CheckRounded style={{ fontSize: 14 }} />
              100% Free
            </TrustChip>
            <TrustChip>
              <CheckRounded style={{ fontSize: 14 }} />
              Zero API Keys
            </TrustChip>
            <TrustChip>
              <CheckRounded style={{ fontSize: 14 }} />
              Open Models
            </TrustChip>
          </TrustRow>
        </HeroCol>

        <CardsCol>
          <LiveCard>
            <CardTop>
              <AvailableBadge>Available</AvailableBadge>
              <MetaPill>FLUX / Lucid</MetaPill>
            </CardTop>

            <StudioSplit>
              <CardCopy>
                <h2>Image Studio</h2>
                <p>
                  Generate images from text, remix uploaded photos, and save to
                  the gallery.
                </p>
                <FilledBtn
                  type="button"
                  onClick={() => onTabChange?.("studio")}
                >
                  Open Studio
                  <ArrowForwardRounded style={{ fontSize: 16 }} />
                </FilledBtn>
              </CardCopy>

              <ThumbStrip>
                {[0, 1, 2].map((i) => (
                  <Thumb key={i}>
                    {thumbs[i] && <img src={thumbs[i]} alt="Recent creation" />}
                  </Thumb>
                ))}
              </ThumbStrip>
            </StudioSplit>
          </LiveCard>

          <LiveCard>
            <CardTop>
              <IconSquare>
                <ChatBubbleOutlineRounded style={{ fontSize: 18 }} />
              </IconSquare>
              <AvailableBadge>Available</AvailableBadge>
            </CardTop>

            <CardCopy>
              <h2>AI Chat</h2>
              <p>
                Ask questions, write code, and summarize text with open models.
              </p>
              <OutlineBtn type="button" onClick={() => onTabChange?.("chat")}>
                Open Chat
                <ArrowForwardRounded style={{ fontSize: 16 }} />
              </OutlineBtn>
            </CardCopy>
          </LiveCard>
        </CardsCol>
      </TopSplit>

      <UpcomingSection>
        <SectionHeading>Upcoming Tools</SectionHeading>
        <UpcomingGrid>
          <UpcomingCard>
            <UpcomingTop>
              <UpcomingTitle>
                <GraphicEqRounded style={{ fontSize: 18, color: "#64748B" }} />
                Audio to Text
              </UpcomingTitle>
              <SoonBadge>Coming Soon</SoonBadge>
            </UpcomingTop>
            <p>Upload audio clips and convert speech into clean text.</p>
          </UpcomingCard>

          <UpcomingCard>
            <UpcomingTop>
              <UpcomingTitle>
                <TranslateRounded style={{ fontSize: 18, color: "#64748B" }} />
                Translator
              </UpcomingTitle>
              <SoonBadge>Coming Soon</SoonBadge>
            </UpcomingTop>
            <p>Translate text across multiple languages in one click.</p>
          </UpcomingCard>

          <UpcomingCard>
            <UpcomingTop>
              <UpcomingTitle>
                <LinkRounded style={{ fontSize: 18, color: "#64748B" }} />
                URL Summarizer
              </UpcomingTitle>
              <SoonBadge>Coming Soon</SoonBadge>
            </UpcomingTop>
            <p>Paste any article link to pull out the main points.</p>
          </UpcomingCard>
        </UpcomingGrid>
      </UpcomingSection>
    </Wrap>
  );
};

export default OverviewHome;
