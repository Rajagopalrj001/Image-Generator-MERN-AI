import React from "react";
import styled from "styled-components";
import HomeOutlined from "@mui/icons-material/HomeOutlined";
import AutoAwesomeOutlined from "@mui/icons-material/AutoAwesomeOutlined";
import CollectionsOutlined from "@mui/icons-material/CollectionsOutlined";
import ViewInArOutlined from "@mui/icons-material/ViewInArOutlined";
import ChatBubbleOutlineRounded from "@mui/icons-material/ChatBubbleOutlineRounded";
import SettingsOutlined from "@mui/icons-material/SettingsOutlined";

const PRIMARY_TABS = [
  { id: "home", label: "Home", Icon: HomeOutlined },
  { id: "studio", label: "Studio", Icon: AutoAwesomeOutlined },
  { id: "gallery", label: "Gallery", Icon: CollectionsOutlined },
  { id: "models", label: "Models", Icon: ViewInArOutlined },
  { id: "chat", label: "AI Chat", Icon: ChatBubbleOutlineRounded },
];

const MOBILE_TABS = [
  { id: "home", label: "Home", Icon: HomeOutlined },
  { id: "studio", label: "Studio", Icon: AutoAwesomeOutlined },
  { id: "gallery", label: "Gallery", Icon: CollectionsOutlined },
  { id: "models", label: "Models", Icon: ViewInArOutlined },
  { id: "settings", label: "Settings", Icon: SettingsOutlined },
];

const RAIL_ITEM_HEIGHT = 60;
const RAIL_ITEM_GAP = 6;

const DesktopRail = styled.aside`
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 82px;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  box-shadow: 2px 0 18px rgba(15, 23, 42, 0.03);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 18px 0 18px 0;
  z-index: 120;

  @media (max-width: 768px) {
    display: none;
  }
`;

const TopGroup = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
`;

const LogoBtn = styled.button`
  width: 56px;
  height: 56px;
  background: transparent;
  border: none;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.18s ease;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
  }

  &:hover {
    transform: scale(1.06);
  }
`;

const RailNav = styled.nav`
  position: relative;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${RAIL_ITEM_GAP}px;
`;

const ActiveRailSlider = styled.div`
  position: absolute;
  top: 0;
  left: 8px;
  right: 8px;
  height: ${RAIL_ITEM_HEIGHT}px;
  border-radius: 12px;
  background: linear-gradient(
    135deg,
    rgba(249, 115, 22, 0.13) 0%,
    rgba(251, 146, 60, 0.08) 100%
  );
  border: 1px solid rgba(249, 115, 22, 0.22);
  pointer-events: none;
  z-index: 0;
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  transform: translateY(
    ${({ $index }) => $index * (RAIL_ITEM_HEIGHT + RAIL_ITEM_GAP)}px
  );
  transition: transform 0.34s cubic-bezier(0.34, 1.32, 0.64, 1), opacity 0.2s ease;

  &::after {
    content: "";
    position: absolute;
    right: -9px;
    top: 10px;
    bottom: 10px;
    width: 3px;
    border-radius: 3px 0 0 3px;
    background: linear-gradient(135deg, #f97316 0%, #fb7185 100%);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const RailItem = styled.button`
  position: relative;
  z-index: 1;
  width: 100%;
  height: ${RAIL_ITEM_HEIGHT}px;
  padding: 0 10px;
  border: none;
  background: transparent;
  color: ${({ $active }) => ($active ? "#EA580C" : "#64748B")};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-family: inherit;
  font-size: clamp(10px, 2.6vw, 11px);
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  cursor: pointer;
  min-width: 0;
  padding: 0 2px;
  transition: color 0.2s ease;
  text-align: center;
  line-height: 1.15;

  &:hover {
    color: #0f172a;
  }
`;

const BottomSettingsBtn = styled(RailItem)`
  width: calc(100% - 16px);
  border-radius: 12px;
  background: ${({ $active }) =>
    $active
      ? "linear-gradient(135deg, rgba(249, 115, 22, 0.13) 0%, rgba(251, 146, 60, 0.08) 100%)"
      : "transparent"};
  border: 1px solid
    ${({ $active }) => ($active ? "rgba(249, 115, 22, 0.22)" : "transparent")};
`;

/* Mobile Top Header */
const MobileHeader = styled.header`
  display: none;

  @media (max-width: 768px) {
    position: sticky;
    top: 0;
    z-index: 110;
    width: 100%;
    height: 58px;
    padding: 0 16px;
    background: rgba(255, 255, 255, 0.94);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
`;

const MobileBrand = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 9px;
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  color: #0f172a;
  font-family: inherit;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.02em;
`;

/* Mobile Bottom Tab Bar */
const MobileBottomBar = styled.nav`
  display: none;

  @media (max-width: 768px) {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 120;
    height: calc(62px + env(safe-area-inset-bottom, 0px));
    padding-bottom: env(safe-area-inset-bottom, 0px);
    background: rgba(255, 255, 255, 0.96);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border-top: 1px solid #e2e8f0;
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    align-items: stretch;
  }
`;

const ActiveMobileSlider = styled.div`
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 20%;
  pointer-events: none;
  z-index: 0;
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  background: linear-gradient(
    180deg,
    rgba(249, 115, 22, 0.12) 0%,
    rgba(251, 146, 60, 0.03) 100%
  );
  transform: translateX(${({ $index }) => $index * 100}%);
  transition: transform 0.34s cubic-bezier(0.34, 1.32, 0.64, 1), opacity 0.2s ease;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 20%;
    right: 20%;
    height: 2.5px;
    border-radius: 0 0 4px 4px;
    background: linear-gradient(135deg, #f97316 0%, #fb7185 100%);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const MobileTab = styled.button`
  position: relative;
  z-index: 1;
  border: none;
  background: transparent;
  color: ${({ $active }) => ($active ? "#EA580C" : "#64748B")};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  font-family: inherit;
  font-size: clamp(10px, 2.6vw, 11px);
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  cursor: pointer;
  min-width: 0;
  padding: 0 2px;
  transition: color 0.2s ease;
`;

const LogoMark = () => <img src="/zerokey.png" alt="ZeroKey Studio logo" />;

const Navbar = ({ activeTab = "home", onTabChange }) => {
  const railIndex = PRIMARY_TABS.findIndex((t) => t.id === activeTab);
  const mobileIndex = MOBILE_TABS.findIndex((t) => t.id === activeTab);

  return (
    <>
      <DesktopRail aria-label="Studio sidebar">
        <TopGroup>
          <LogoBtn
            type="button"
            onClick={() => onTabChange?.("home")}
            aria-label="ZeroKey Studio Home"
            title="ZeroKey Studio"
          >
            <LogoMark />
          </LogoBtn>

          <RailNav aria-label="Primary navigation">
            <ActiveRailSlider
              $index={Math.max(0, railIndex)}
              $visible={railIndex >= 0}
              aria-hidden="true"
            />
            {PRIMARY_TABS.map(({ id, label, Icon }) => (
              <RailItem
                key={id}
                type="button"
                $active={activeTab === id}
                onClick={() => onTabChange?.(id)}
              >
                <Icon style={{ fontSize: 21 }} />
                <span>{label}</span>
              </RailItem>
            ))}
          </RailNav>
        </TopGroup>

        <BottomSettingsBtn
          type="button"
          $active={activeTab === "settings"}
          onClick={() => onTabChange?.("settings")}
          aria-label="Settings"
          title="Settings & Guide"
        >
          <SettingsOutlined style={{ fontSize: 21 }} />
          <span>Settings</span>
        </BottomSettingsBtn>
      </DesktopRail>

      <MobileHeader>
        <MobileBrand
          type="button"
          onClick={() => onTabChange?.("home")}
          aria-label="ZeroKey Studio Home"
        >
          <LogoBtn as="span" style={{ width: 38, height: 38 }}>
            <LogoMark />
          </LogoBtn>
          <span>ZeroKey Studio</span>
        </MobileBrand>
      </MobileHeader>

      <MobileBottomBar aria-label="Mobile navigation">
        <ActiveMobileSlider
          $index={Math.max(0, mobileIndex)}
          $visible={mobileIndex >= 0}
          aria-hidden="true"
        />
        {MOBILE_TABS.map(({ id, label, Icon }) => (
          <MobileTab
            key={id}
            type="button"
            $active={activeTab === id}
            onClick={() => onTabChange?.(id)}
          >
            <Icon style={{ fontSize: 20 }} />
            <span>{label}</span>
          </MobileTab>
        ))}
      </MobileBottomBar>
    </>
  );
};

export default Navbar;
