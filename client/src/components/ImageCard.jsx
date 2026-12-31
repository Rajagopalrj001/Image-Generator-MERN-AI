import React from "react";
import styled, { css } from "styled-components";
import FavoriteBorderRounded from "@mui/icons-material/FavoriteBorderRounded";
import FavoriteRounded from "@mui/icons-material/FavoriteRounded";
import FileDownloadOutlined from "@mui/icons-material/FileDownloadOutlined";
import CropSquareRounded from "@mui/icons-material/CropSquareRounded";
import FileSaver from "file-saver";

const getSpanStyles = ($span) => {
  if ($span === "hero") {
    return css`
      grid-column: span 2;
      grid-row: span 2;
      aspect-ratio: auto;
      height: 100%;

      @media (max-width: 720px) {
        grid-column: span 2;
        grid-row: span 2;
      }
    `;
  }
  if ($span === "wide") {
    return css`
      grid-column: span 2;
      grid-row: span 1;
      aspect-ratio: auto;
      height: 100%;

      @media (max-width: 720px) {
        grid-column: span 2;
        grid-row: span 1;
      }
    `;
  }
  if ($span === "tall") {
    return css`
      grid-column: span 1;
      grid-row: span 2;
      aspect-ratio: auto;
      height: 100%;

      @media (max-width: 720px) {
        grid-column: span 1;
        grid-row: span 2;
      }
    `;
  }
  if ($span === "tile") {
    return css`
      aspect-ratio: auto;
      height: 100%;
    `;
  }
  return css`
    aspect-ratio: 1 / 1;
  `;
};

const Card = styled.article`
  position: relative;
  width: 100%;
  border-radius: 16px;
  overflow: hidden;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  cursor: pointer;
  transition: border-color 0.22s ease, transform 0.22s ease, box-shadow 0.22s ease;

  ${({ $span }) => getSpanStyles($span)}

  ${({ $deferRender }) =>
    $deferRender &&
    css`
      content-visibility: auto;
      contain-intrinsic-size: auto 240px;
    `}

  &:hover {
    border-color: rgba(249, 115, 22, 0.55);
    transform: translateY(-2px);
    box-shadow: 0 14px 30px rgba(15, 23, 42, 0.12);
  }
`;

const Photo = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.35s ease;

  ${Card}:hover & {
    transform: scale(1.03);
  }
`;

const TopBar = styled.div`
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 2;
`;

const BottomGradient = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 28px 12px 12px 12px;
  background: linear-gradient(
    to top,
    rgba(9, 10, 20, 0.88) 0%,
    rgba(9, 10, 20, 0.38) 55%,
    transparent 100%
  );
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
  z-index: 2;
`;

const CaptionGroup = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const PromptText = styled.p`
  margin: 0;
  font-size: 12px;
  line-height: 1.35;
  color: #f8fafc;
  font-weight: 500;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const AuthorText = styled.span`
  font-size: 11px;
  color: #94a3b8;
`;

const RatioBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 9px;
  border-radius: 8px;
  background: rgba(13, 15, 26, 0.72);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #e2e8f0;
  font-size: 11px;
  font-weight: 500;
  user-select: none;
`;

const GlassBtn = styled.button`
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  border-radius: 9px;
  background: rgba(13, 15, 26, 0.72);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid
    ${({ $active }) =>
      $active ? "rgba(249, 115, 22, 0.6)" : "rgba(255, 255, 255, 0.12)"};
  color: ${({ $active }) => ($active ? "#FB923C" : "#E2E8F0")};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  transition: all 0.16s ease;

  &:hover {
    background: rgba(24, 27, 46, 0.92);
    border-color: rgba(255, 255, 255, 0.28);
    color: ${({ $active }) => ($active ? "#FB923C" : "#FFFFFF")};
  }
`;

const optimizeThumbUrl = (url) => {
  if (
    typeof url === "string" &&
    url.includes("res.cloudinary.com") &&
    url.includes("/image/upload/") &&
    !url.includes("/image/upload/f_auto")
  ) {
    return url.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_640/");
  }
  return url;
};

const ImageCard = ({
  item,
  index = 0,
  isLiked = false,
  onToggleLike,
  onSelect,
  collageSpan,
}) => {
  const isPriority = index < 2;
  const isLazy = index >= 6;
  const deferRender = index >= 12;
  const thumbSrc = optimizeThumbUrl(item?.photo);

  const handleDownload = (e) => {
    e.stopPropagation();
    const safeName = (item?.prompt || "zerokey-image")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 36);
    FileSaver.saveAs(item?.photo, `${safeName || "zerokey-image"}.jpg`);
  };

  const handleLike = (e) => {
    e.stopPropagation();
    onToggleLike?.(item?._id || item?.photo);
  };

  return (
    <Card
      $span={collageSpan}
      $deferRender={deferRender}
      onClick={() => onSelect?.(item)}
    >
      <Photo
        src={thumbSrc}
        alt={item?.prompt || "AI generated artwork"}
        loading={isLazy ? "lazy" : undefined}
        fetchPriority={isPriority ? "high" : undefined}
        decoding="async"
      />
      <TopBar>
        <RatioBadge>
          <CropSquareRounded style={{ fontSize: 13 }} />
          1:1
        </RatioBadge>
        <GlassBtn
          type="button"
          onClick={handleDownload}
          aria-label="Download image"
          title="Download"
        >
          <FileDownloadOutlined style={{ fontSize: 16 }} />
        </GlassBtn>
      </TopBar>
      <BottomGradient>
        <CaptionGroup>
          <PromptText>{item?.prompt || "AI Generated Image"}</PromptText>
          <AuthorText>by {item?.name || "ZeroKey Studio"}</AuthorText>
        </CaptionGroup>
        <GlassBtn
          type="button"
          $active={isLiked}
          onClick={handleLike}
          aria-label={isLiked ? "Unlike image" : "Like image"}
          title={isLiked ? "Unlike" : "Like"}
        >
          {isLiked ? (
            <FavoriteRounded style={{ fontSize: 15 }} />
          ) : (
            <FavoriteBorderRounded style={{ fontSize: 15 }} />
          )}
        </GlassBtn>
      </BottomGradient>
    </Card>
  );
};

export default ImageCard;
