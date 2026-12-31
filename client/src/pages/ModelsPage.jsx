import React, { useState, useMemo, useRef, useEffect } from "react";
import styled from "styled-components";
import SearchRounded from "@mui/icons-material/SearchRounded";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import ImageOutlined from "@mui/icons-material/ImageOutlined";
import AutoFixHighOutlined from "@mui/icons-material/AutoFixHighOutlined";
import BrushOutlined from "@mui/icons-material/BrushOutlined";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import GraphicEqRounded from "@mui/icons-material/GraphicEqRounded";
import LinkRounded from "@mui/icons-material/LinkRounded";

const MODEL_CATALOG = [
  {
    id: "flux-1-schnell",
    name: "FLUX.1 Schnell",
    category: "Image",
    badges: ["Fast", "Image"],
    desc: "Fast 1:1 image generation with sharp detail and accurate prompt following.",
    Icon: ImageOutlined,
    live: true,
    targetTab: "studio",
  },
  {
    id: "flux-2-klein",
    name: "FLUX.2 Klein 4B",
    category: "Image",
    badges: ["Img2Img", "Fast"],
    desc: "Reference image remixing & text-to-image.",
    Icon: AutoFixHighOutlined,
    live: true,
    targetTab: "studio",
  },
  {
    id: "lucid-origin",
    name: "Leonardo Lucid Origin",
    category: "Image",
    badges: ["Artistic", "Image"],
    desc: "Dramatic lighting & expressive illustrations.",
    Icon: BrushOutlined,
    live: true,
    targetTab: "studio",
  },
  {
    id: "gpt-oss-120b",
    name: "GPT-OSS 120B",
    category: "Text",
    badges: ["Text / LLM", "Fast"],
    desc: "Fast open-weights text & coding model.",
    Icon: DescriptionOutlined,
    live: true,
    targetTab: "chat",
  },
  {
    id: "whisper-audio",
    name: "Whisper Audio",
    category: "Audio",
    badges: ["Audio"],
    desc: "Speech-to-text audio transcription.",
    Icon: GraphicEqRounded,
    live: false,
  },
  {
    id: "url-summarizer",
    name: "URL Summarizer",
    category: "Utilities",
    badges: ["Utilities"],
    desc: "Extract key takeaways from web links.",
    Icon: LinkRounded,
    live: false,
  },
];

const CATEGORIES = ["All", "Image", "Text", "Audio", "Utilities"];

const Page = styled.main`
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding: clamp(16px, 3vw, 32px) clamp(12px, 3.2vw, 36px) clamp(36px, 5vw, 64px);
  display: flex;
  flex-direction: column;
  gap: clamp(16px, 2.5vw, 22px);
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
`;

const HeaderLeft = styled.div`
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
    color: #64748b;
  }
`;

const SearchBox = styled.div`
  width: 310px;
  height: 42px;
  padding: 0 10px 0 14px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.03);
  display: flex;
  align-items: center;
  gap: 8px;
  color: #64748b;

  &:focus-within {
    border-color: #f97316;
  }

  input {
    flex: 1;
    min-width: 0;
    border: none;
    outline: none;
    background: transparent;
    color: #0f172a;
    font-family: inherit;
    font-size: 13.5px;

    &::placeholder {
      color: #94a3b8;
    }
  }

  @media (max-width: 768px) {
    width: 100%;
  }
`;

const ShortcutKey = styled.kbd`
  padding: 2px 7px;
  border-radius: 6px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  color: #94a3b8;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;

  @media (max-width: 768px) {
    display: none;
  }
`;

const FilterBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
`;

const SegmentedGroup = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.03);
  max-width: 100%;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  & > * {
    flex-shrink: 0;
  }
`;

const FilterBtn = styled.button`
  height: 32px;
  padding: 0 14px;
  border-radius: 8px;
  border: none;
  background: ${({ $active }) => ($active ? "#FFF7ED" : "transparent")};
  color: ${({ $active }) => ($active ? "#C2410C" : "#475569")};
  font-family: inherit;
  font-size: 13px;
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;

  &:hover {
    color: ${({ $active }) => ($active ? "#C2410C" : "#0F172A")};
    background: ${({ $active }) => ($active ? "#FFF7ED" : "#F8FAFC")};
  }
`;

const CountTag = styled.span`
  font-size: 13px;
  color: #64748b;
  font-weight: 500;
`;

const DirectoryCard = styled.section`
  width: 100%;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.04);
  overflow: hidden;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 18px 22px;
  border-bottom: 1px solid #f1f5f9;
  transition: background 0.15s ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: #fffdfb;
  }

  @media (max-width: 720px) {
    flex-direction: column;
    align-items: flex-start;
    padding: 16px;
    gap: 14px;
  }
`;

const RowLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
  flex: 1;
`;

const IconBox = styled.div`
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: 11px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  color: #334155;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const RowText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;

  p {
    margin: 0;
    font-size: 13.5px;
    color: #64748b;
    line-height: 1.45;
  }
`;

const TitleLine = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;

  h2 {
    margin: 0;
    font-size: 15.5px;
    font-weight: 700;
    color: #0f172a;
  }
`;

const TagPill = styled.span`
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  background: ${({ $warm }) => ($warm ? "#FFF7ED" : "#F1F5F9")};
  color: ${({ $warm }) => ($warm ? "#C2410C" : "#475569")};
`;

const RowRight = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;

  @media (max-width: 720px) {
    width: 100%;
    justify-content: space-between;
  }
`;

const CategoryPill = styled.span`
  padding: 4px 11px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  color: #334155;
  font-size: 12px;
  font-weight: 500;

  @media (max-width: 860px) {
    display: none;
  }
`;

const StatusText = styled.span`
  font-size: 12.5px;
  font-weight: 600;
  color: ${({ $live }) => ($live ? "#EA580C" : "#94A3B8")};
  min-width: 84px;
  text-align: right;

  @media (max-width: 720px) {
    text-align: left;
  }
`;

const OpenBtn = styled.button`
  height: 36px;
  min-width: 96px;
  padding: 0 16px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(135deg, #f97316 0%, #fb7185 100%);
  color: #ffffff;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
  box-shadow: 0 6px 14px rgba(249, 115, 22, 0.22);
  transition: transform 0.15s ease, filter 0.15s ease;

  &:hover {
    filter: brightness(1.06);
    transform: translateY(-1px);
  }
`;

const SoonBtn = styled.button`
  height: 36px;
  min-width: 96px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #94a3b8;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: not-allowed;
`;

const EmptyRow = styled.div`
  padding: 40px 20px;
  text-align: center;
  color: #64748b;
  font-size: 14px;
`;

const ModelsPage = ({ onSelectModel, onTabChange }) => {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const searchRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    return MODEL_CATALOG.filter((m) => {
      if (category !== "All" && m.category !== category) return false;
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        m.desc.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.badges.some((b) => b.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  return (
    <Page>
      <HeaderRow>
        <HeaderLeft>
          <h1>Models &amp; Tools</h1>
          <p>Pick a free model to open directly in the studio.</p>
        </HeaderLeft>

        <SearchBox>
          <SearchRounded style={{ fontSize: 18 }} />
          <input
            ref={searchRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search models or tools..."
            aria-label="Search models"
          />
          <ShortcutKey>/</ShortcutKey>
        </SearchBox>
      </HeaderRow>

      <FilterBar>
        <SegmentedGroup role="tablist" aria-label="Model categories">
          {CATEGORIES.map((cat) => (
            <FilterBtn
              key={cat}
              type="button"
              $active={category === cat}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </FilterBtn>
          ))}
        </SegmentedGroup>
        <CountTag>{filtered.length} models</CountTag>
      </FilterBar>

      <DirectoryCard>
        {filtered.length > 0 ? (
          filtered.map((model) => {
            const Icon = model.Icon;
            return (
              <Row key={model.id}>
                <RowLeft>
                  <IconBox>
                    <Icon style={{ fontSize: 20 }} />
                  </IconBox>
                  <RowText>
                    <TitleLine>
                      <h2>{model.name}</h2>
                      {model.badges.map((b, i) => (
                        <TagPill key={b} $warm={i === 0 && model.live}>
                          {b}
                        </TagPill>
                      ))}
                    </TitleLine>
                    <p>{model.desc}</p>
                  </RowText>
                </RowLeft>

                <RowRight>
                  <CategoryPill>{model.category}</CategoryPill>
                  <StatusText $live={model.live}>
                    {model.live ? "Live Free" : "Coming Soon"}
                  </StatusText>
                  {model.live ? (
                    <OpenBtn
                      type="button"
                      onClick={() => {
                        if (model.targetTab === "studio") {
                          onSelectModel?.(model.id);
                        }
                        onTabChange?.(model.targetTab);
                      }}
                    >
                      Open
                      <ArrowForwardRounded style={{ fontSize: 15 }} />
                    </OpenBtn>
                  ) : (
                    <SoonBtn type="button" disabled>
                      Soon
                    </SoonBtn>
                  )}
                </RowRight>
              </Row>
            );
          })
        ) : (
          <EmptyRow>No models match "{query}".</EmptyRow>
        )}
      </DirectoryCard>
    </Page>
  );
};

export default ModelsPage;
