# TODO: OCR BCTC còn lại sang Markdown

Vốn hóa tại ngày 2026-12-24 (theo `company_list.json`), xếp từ lớn đến nhỏ. Lập ngày 2027-01-01.

- Đã xong: 42 công ty.
- Còn lại: 333 công ty, 4.433 file PDF, 187.967 trang.
- Chi phí OCR dự toán: khoảng $956 (~$5,05 mỗi 1.000 trang, trung bình 29.671 trang đã làm; quy theo giá API, chưa gồm agent chính).
- Số trang chưa tính 24 file lỗi ở cuối.

Mỗi đợt 10 công ty: chạy lệnh của đợt, xong thì đánh dấu `[x]`. ⚠ = có file lỗi, xem mục cuối.

## Đợt 1 (hạng 1–10, 6.983 trang)

```
/bctc-pdf-to-md VGI ACB GVR LPB DMX MSB VCK KSF SAB MVN
```

- [x] 1. **VGI** — Tổng Công ty cổ phần Đầu tư Quốc tế Viettel (UPCOM) · 193.440 tỷ · 16 file, 693 trang
- [x] 2. **ACB** — Ngân hàng Thương mại Cổ phần Á Châu (HOSE) · 106.511 tỷ · 16 file, 642 trang
- [ ] 3. **GVR** — Tập đoàn Công nghiệp Cao su Việt Nam - Công ty cổ phần (HOSE) · 100.600 tỷ · 16 file, 1.469 trang
- [ ] 4. **LPB** — Ngân hàng Thương mại cổ phần Lộc Phát Việt Nam (HOSE) · 94.398 tỷ · 8 file, 721 trang
- [ ] 5. **DMX** — Công ty cổ phần Đầu tư Điện Máy Xanh (HOSE) · 93.178 tỷ · 8 file, 357 trang
- [ ] 6. **MSB** ⚠ — Ngân hàng Thương mại Cổ phần Hàng Hải Việt Nam (HOSE) · 74.178 tỷ · 16 file, 647 trang
- [ ] 7. **VCK** — Công ty Cổ phần Chứng khoán VPS (HOSE) · 61.116 tỷ · 8 file, 412 trang
- [ ] 8. **KSF** — Công ty cổ phần Tập đoàn Sunshine (HNX) · 59.386 tỷ · 16 file, 712 trang
- [ ] 9. **SAB** — Tổng Công ty Cổ phần Bia - Rượu - Nước giải khát Sài Gòn (HOSE) · 56.818 tỷ · 16 file, 731 trang
- [ ] 10. **MVN** — Tổng Công ty Hàng hải Việt Nam – Công ty cổ phần (UPCOM) · 56.008 tỷ · 16 file, 599 trang

## Đợt 2 (hạng 11–20, 8.491 trang)

```
/bctc-pdf-to-md SHB MSR SSB NVB GEE POW FOX BVH VPX THD
```

- [ ] 11. **SHB** — Ngân hàng Thương mại Cổ phần Sài Gòn - Hà Nội (HOSE) · 55.040 tỷ · 16 file, 706 trang
- [ ] 12. **MSR** — CÔNG TY CỔ PHẦN MASAN HIGH-TECH MATERIALS (UPCOM) · 54.713 tỷ · 16 file, 1.126 trang
- [ ] 13. **SSB** — Ngân hàng Thương mại Cổ phần Đông Nam Á (HOSE) · 49.777 tỷ · 16 file, 1.056 trang
- [ ] 14. **NVB** — Ngân hàng Thương mại Cổ phần Quốc Dân (HNX) · 46.502 tỷ · 16 file, 854 trang
- [ ] 15. **GEE** — Công ty cổ phần Điện lực Gelex (HOSE) · 39.903 tỷ · 16 file, 754 trang
- [ ] 16. **POW** — Tổng Công ty Điện lực Dầu khí Việt Nam – Công ty cổ phần (HOSE) · 36.814 tỷ · 16 file, 566 trang
- [ ] 17. **FOX** — Công ty Cổ phần Viễn thông FPT (UPCOM) · 36.657 tỷ · 16 file, 602 trang
- [ ] 18. **BVH** — Tập đoàn Bảo Việt (HOSE) · 36.077 tỷ · 24 file, 1.833 trang
- [ ] 19. **VPX** — Công ty cổ phần Chứng khoán VPBank (HOSE) · 35.616 tỷ · 8 file, 617 trang
- [ ] 20. **THD** — CÔNG TY CỔ PHẦN THAIHOLDINGS (HNX) · 30.800 tỷ · 10 file, 377 trang

## Đợt 3 (hạng 21–30, 6.677 trang)

```
/bctc-pdf-to-md OCB HCM GMD BCM VIX REE EIB FRT KSV NAB
```

- [ ] 21. **OCB** — Ngân hàng Thương mại Cổ phần Phương Đông (HOSE) · 30.778 tỷ · 16 file, 1.136 trang
- [ ] 22. **HCM** — Công ty Cổ phần Chứng khoán Thành phố Hồ Chí Minh (HOSE) · 30.320 tỷ · 8 file, 508 trang
- [ ] 23. **GMD** — Công Ty TNHH Vận Tải Và Công Nghiệp Hàng Hải Gemadept Holding (HOSE) · 30.194 tỷ · 16 file, 659 trang
- [ ] 24. **BCM** — Tập đoàn Đầu tư và Phát triển Công nghiệp Becamex - CTCP (HOSE) · 28.463 tỷ · 16 file, 917 trang
- [ ] 25. **VIX** — CÔNG TY CỔ PHẦN CHỨNG KHOÁN VIX (HOSE) · 28.429 tỷ · 8 file, 347 trang
- [ ] 26. **REE** — Công ty Cổ phần Cơ điện lạnh (HOSE) · 26.806 tỷ · 16 file, 549 trang
- [ ] 27. **EIB** — Ngân hàng Thương mại Cổ phần Xuất nhập khẩu Việt Nam (HOSE) · 25.985 tỷ · 16 file, 678 trang
- [ ] 28. **FRT** — Công ty cổ phần Bán lẻ Kỹ thuật số FPT (HOSE) · 25.749 tỷ · 16 file, 466 trang
- [ ] 29. **KSV** — Tổng công ty Khoáng sản TKV - CTCP (HNX) · 25.500 tỷ · 16 file, 642 trang
- [ ] 30. **NAB** — Ngân hàng Thương mại Cổ phần Nam Á (HOSE) · 24.934 tỷ · 16 file, 775 trang

## Đợt 4 (hạng 31–40, 7.056 trang)

```
/bctc-pdf-to-md LPS PGV KBC VPI NVL GEX GTD SBT KLB BAB
```

- [ ] 31. **LPS** — Công ty Cổ phần Chứng khoán LPBank (HOSE) · 24.933 tỷ · 8 file, 356 trang
- [ ] 32. **PGV** — Tổng Công ty Phát điện 3 - Công ty cổ phần (HOSE) · 24.267 tỷ · 16 file, 724 trang
- [ ] 33. **KBC** — Tổng Công ty Phát triển Đô thị Kinh Bắc - CTCP (HOSE) · 24.156 tỷ · 16 file, 863 trang
- [ ] 34. **VPI** — Công Ty Cổ Phần Phát Triển Bất Động Sản Văn Phú (HOSE) · 23.507 tỷ · 16 file, 917 trang
- [ ] 35. **NVL** — Công ty cổ phần Tập đoàn Đầu tư Địa ốc No Va (HOSE) · 22.790 tỷ · 16 file, 1.195 trang
- [ ] 36. **GEX** — Công ty Cổ phần Tập đoàn Gelex (HOSE) · 21.590 tỷ · 16 file, 840 trang
- [ ] 37. **GTD** — Công ty cổ phần Giầy Thượng Đình (UPCOM) · 21.586 tỷ · 1 file, 32 trang
- [ ] 38. **SBT** — Công ty Cổ phần Thành Thành Công - Biên Hòa (HOSE) · 20.368 tỷ · 12 file, 785 trang
- [ ] 39. **KLB** — Ngân hàng Thương mại Cổ phần Kiên Long (HOSE) · 19.773 tỷ · 16 file, 645 trang
- [ ] 40. **BAB** — Ngân hàng Thương mại cổ phần Bắc Á (HNX) · 19.017 tỷ · 16 file, 699 trang

## Đợt 5 (hạng 41–50, 7.025 trang)

```
/bctc-pdf-to-md GEL VND QNS VCI HAG VNZ VBB VGC IDP PVS
```

- [ ] 41. **GEL** — Công ty Cổ phần Hạ tầng GELEX (HOSE) · 18.957 tỷ · 14 file, 882 trang
- [ ] 42. **VND** — Công ty Cổ phần Chứng khoán VNDIRECT (HOSE) · 18.420 tỷ · 12 file, 569 trang
- [ ] 43. **QNS** — Công Ty Cổ Phần Đường Quảng Ngãi (UPCOM) · 18.225 tỷ · 16 file, 524 trang
- [ ] 44. **VCI** — Công ty Cổ phần Chứng khoán Vietcap (HOSE) · 17.975 tỷ · 8 file, 435 trang
- [ ] 45. **HAG** — Công ty Cổ phần Hoàng Anh Gia Lai (HOSE) · 17.300 tỷ · 16 file, 727 trang
- [ ] 46. **VNZ** — Công Ty Cổ Phần Tập Đoàn VNG (UPCOM) · 16.970 tỷ · 16 file, 693 trang
- [ ] 47. **VBB** ⚠ — Ngân hàng Thương mại Cổ phần Việt Nam Thương Tín (HOSE) · 16.584 tỷ · 17 file, 618 trang
- [ ] 48. **VGC** — Tổng Công ty Viglacera - CTCP (HOSE) · 16.499 tỷ · 16 file, 681 trang
- [ ] 49. **IDP** — Công ty Cổ phần Sữa Quốc tế Lof (UPCOM) · 15.871 tỷ · 16 file, 286 trang
- [ ] 50. **PVS** — Tổng Công ty Cổ phần Dịch vụ Kỹ thuật Dầu khí Việt Nam (HNX) · 15.527 tỷ · 17 file, 1.610 trang

## Đợt 6 (hạng 51–60, 8.192 trang)

```
/bctc-pdf-to-md PVI KDH CRV IDC MBS CC1 PVD VSF KDC LGC
```

- [ ] 51. **PVI** — Công ty Cổ phần PVI (HNX) · 15.460 tỷ · 22 file, 944 trang
- [ ] 52. **KDH** — Công ty Cổ phần Đầu tư và Kinh doanh Nhà Khang Điền (HOSE) · 15.006 tỷ · 16 file, 628 trang
- [ ] 53. **CRV** — CTCP Tập đoàn Bất động sản CRV (HOSE) · 14.229 tỷ · 14 file, 967 trang
- [ ] 54. **IDC** — Tổng Công ty IDICO - CTCP (HNX) · 14.193 tỷ · 16 file, 968 trang
- [ ] 55. **MBS** — Công ty Cổ phần chứng khoán MB (HNX) · 14.113 tỷ · 8 file, 549 trang
- [ ] 56. **CC1** — Tổng Công ty Xây dựng Số 1 – CTCP (UPCOM) · 13.980 tỷ · 16 file, 847 trang
- [ ] 57. **PVD** — Tổng Công ty Cổ phần Khoan và Dịch vụ khoan dầu khí (HOSE) · 13.916 tỷ · 16 file, 1.004 trang
- [ ] 58. **VSF** ⚠ — Tổng Công ty Lương thực Miền Nam – Công ty cổ phần (UPCOM) · 13.831 tỷ · 16 file, 715 trang
- [ ] 59. **KDC** — CÔNG TY CỔ PHẦN TẬP ĐOÀN KIDO (HOSE) · 13.817 tỷ · 16 file, 791 trang
- [ ] 60. **LGC** — Công ty Cổ phần đầu tư cầu đường CII (HOSE) · 13.746 tỷ · 16 file, 779 trang

## Đợt 7 (hạng 61–70, 5.956 trang)

```
/bctc-pdf-to-md DCM HUT PHP BAF VEF HGI DGC TAL DXG F88
```

- [ ] 61. **DCM** — Công ty Cổ phần Phân Bón Dầu khí Cà Mau (HOSE) · 13.526 tỷ · 16 file, 567 trang
- [ ] 62. **HUT** — Công ty Cổ phần TASCO (HNX) · 13.033 tỷ · 16 file, 692 trang
- [ ] 63. **PHP** — Công ty Cổ phần Cảng Hải Phòng (UPCOM) · 12.622 tỷ · 16 file, 635 trang
- [ ] 64. **BAF** — Công ty Cổ phần Nông nghiệp BAF Việt Nam (HOSE) · 12.493 tỷ · 16 file, 680 trang
- [ ] 65. **VEF** — Công ty cổ phần Trung Tâm Hội Chợ Triển Lãm Việt Nam (UPCOM) · 12.173 tỷ · 8 file, 254 trang
- [ ] 66. **HGI** — Cổ phiếu Công ty cổ phần Đầu tư Quốc tế Hoàng Anh Gia Lai (UPCOM) · 12.156 tỷ · 4 file, 179 trang
- [ ] 67. **DGC** — Công ty cổ phần Tập đoàn Hóa chất Đức Giang (HOSE) · 12.001 tỷ · 16 file, 667 trang
- [ ] 68. **TAL** — CTCP Đầu tư Bất động sản Taseco (HOSE) · 11.976 tỷ · 16 file, 988 trang
- [ ] 69. **DXG** — Công ty Cổ phần Bluemarq Group (HOSE) · 11.400 tỷ · 16 file, 796 trang
- [ ] 70. **F88** — Công ty cổ phần Đầu tư F88 (UPCOM) · 11.223 tỷ · 14 file, 498 trang

## Đợt 8 (hạng 71–80, 6.377 trang)

```
/bctc-pdf-to-md NTP DPM PAP OIL TCH SJS SHS DHG BWE BVB
```

- [ ] 71. **NTP** — Công ty Cổ phần Nhựa Thiếu niên Tiền Phong (HNX) · 11.206 tỷ · 16 file, 413 trang
- [ ] 72. **DPM** — Tổng Công ty Cổ phần Phân bón và Hóa chất dầu khí (HOSE) · 10.743 tỷ · 16 file, 618 trang
- [ ] 73. **PAP** — Công ty Cổ phần Dầu khí Đầu tư Khai thác Cảng Phước An (UPCOM) · 10.603 tỷ · 8 file, 196 trang
- [ ] 74. **OIL** — Tổng Công ty Dầu Việt Nam – Công ty cổ phần (UPCOM) · 10.569 tỷ · 16 file, 740 trang
- [ ] 75. **TCH** — Công ty Cổ phần Đầu tư Dịch vụ Tài chính Hoàng Huy (HOSE) · 10.535 tỷ · 14 file, 1.035 trang
- [ ] 76. **SJS** — Công Ty Cổ Phần SJ Group (HOSE) · 10.438 tỷ · 16 file, 785 trang
- [ ] 77. **SHS** — Công ty Cổ phần Chứng khoán Sài Gòn Hà Nội (HNX) · 10.344 tỷ · 8 file, 331 trang
- [ ] 78. **DHG** — Công ty Cổ phần Dược Hậu Giang (HOSE) · 10.290 tỷ · 8 file, 290 trang
- [ ] 79. **BWE** — Công ty Cổ phần - Tổng công ty nước - Môi trường Bình Dương (HOSE) · 10.230 tỷ · 16 file, 1.123 trang
- [ ] 80. **BVB** — Ngân hàng TMCP Bản Việt (HOSE) · 10.205 tỷ · 16 file, 846 trang

## Đợt 9 (hạng 81–90, 6.430 trang)

```
/bctc-pdf-to-md SIP VGR SJG PDR VSH PCB VHC PVT HAH TIN
```

- [ ] 81. **SIP** — Công ty Cổ phần Đầu tư Sài Gòn VRG (HOSE) · 10.048 tỷ · 16 file, 687 trang
- [ ] 82. **VGR** — Công ty cổ phần Cảng Xanh Vip (UPCOM) · 9.808 tỷ · 8 file, 224 trang
- [ ] 83. **SJG** ⚠ — Tổng Công ty Sông Đà - CTCP (UPCOM) · 9.777 tỷ · 16 file, 530 trang
- [ ] 84. **PDR** — Công ty Cổ phần Phát triển Bất động sản Phát Đạt (HOSE) · 9.479 tỷ · 16 file, 751 trang
- [ ] 85. **VSH** — Công ty Cổ phần Thủy điện Vĩnh Sơn – Sông Hinh (HOSE) · 9.332 tỷ · 16 file, 534 trang
- [ ] 86. **PCB** — Ngân hàng Thương mại Cổ phần Đại Chúng Việt Nam (UPCOM) · 9.206 tỷ · 16 file, 1.066 trang
- [ ] 87. **VHC** — Công ty Cổ phần Vĩnh Hoàn (HOSE) · 9.143 tỷ · 16 file, 745 trang
- [ ] 88. **PVT** — Tổng Công ty Cổ phần Vận tải dầu khí (HOSE) · 9.046 tỷ · 16 file, 588 trang
- [ ] 89. **HAH** — Công ty Cổ phần Vận tải và xếp dỡ Hải An (HOSE) · 8.892 tỷ · 16 file, 812 trang
- [ ] 90. **TIN** — Công ty Tài chính tổng hợp cổ phần Tín Việt (UPCOM) · 8.796 tỷ · 8 file, 493 trang

## Đợt 10 (hạng 91–100, 5.929 trang)

```
/bctc-pdf-to-md KAI NLG VCG VAB ORS PET PC1 DSE SNZ EVF
```

- [ ] 91. **KAI** — Cổ phiếu Công ty cổ phần Chứng khoán KAFI (UPCOM) · 8.516 tỷ · 8 file, 462 trang
- [ ] 92. **NLG** — Công ty Cổ phần Đầu tư Nam Long (HOSE) · 8.465 tỷ · 16 file, 765 trang
- [ ] 93. **VCG** — Tổng Công ty Cổ phần Xuất nhập khẩu và xây dựng Việt Nam (HOSE) · 8.378 tỷ · 16 file, 689 trang
- [ ] 94. **VAB** — Ngân hàng Thương mại Cổ phần Việt Á (HOSE) · 8.272 tỷ · 16 file, 773 trang
- [ ] 95. **ORS** — Công ty Cổ phần Chứng khoán Tiên Phong (HOSE) · 8.173 tỷ · 8 file, 370 trang
- [ ] 96. **PET** — Tổng Công Ty Cổ Phần Dịch Vụ Tổng Hợp Dầu Khí (HOSE) · 8.093 tỷ · 16 file, 531 trang
- [ ] 97. **PC1** — Công ty Cổ phần Tập đoàn PC1 (HOSE) · 8.017 tỷ · 16 file, 762 trang
- [ ] 98. **DSE** — Công ty cổ phần Chứng khoán DNSE (HOSE) · 7.880 tỷ · 8 file, 256 trang
- [ ] 99. **SNZ** — Tổng Công ty Cổ phần Phát triển khu Công Nghiệp (UPCOM) · 7.869 tỷ · 16 file, 819 trang
- [ ] 100. **EVF** — Công ty Tài chính Tổng hợp Cổ phần Điện lực (HOSE) · 7.796 tỷ · 9 file, 502 trang

## Đợt 11 (hạng 101–110, 7.684 trang)

```
/bctc-pdf-to-md DGW HSG AMY VTP AIG CTD BSI TDM CTR CII
```

- [ ] 101. **DGW** — Công ty Cổ phần Thế giới Số (HOSE) · 7.594 tỷ · 16 file, 632 trang
- [ ] 102. **HSG** — Công ty Cổ phần Tập đoàn Hoa Sen (HOSE) · 7.548 tỷ · 20 file, 797 trang
- [ ] 103. **AMY** — Công ty cổ phần Công nghiệp Á Mỹ (HOSE) · 7.546 tỷ · 8 file, 304 trang
- [ ] 104. **VTP** — Tổng công ty Cổ phần Bưu chính Viettel (HOSE) · 7.470 tỷ · 16 file, 951 trang
- [ ] 105. **AIG** — Công ty Cổ phần nguyên liệu Á Châu AIG (UPCOM) · 7.464 tỷ · 16 file, 669 trang
- [ ] 106. **CTD** — Công ty Cổ phần Xây dựng Coteccons (HOSE) · 7.201 tỷ · 22 file, 1.182 trang
- [ ] 107. **BSI** — Công ty Cổ phần Chứng khoán BIDV (HOSE) · 7.112 tỷ · 8 file, 586 trang
- [ ] 108. **TDM** — Công ty cổ phần Nước Thủ Dầu Một (HOSE) · 7.052 tỷ · 8 file, 384 trang
- [ ] 109. **CTR** — Tổng công ty cổ phần công trình Viettel (HOSE) · 6.918 tỷ · 16 file, 971 trang
- [ ] 110. **CII** — Công ty Cổ phần Đầu tư Hạ tầng Kỹ thuật Thành phố Hồ Chí Minh (HOSE) · 6.743 tỷ · 16 file, 1.208 trang

## Đợt 12 (hạng 111–120, 6.135 trang)

```
/bctc-pdf-to-md PGB DIG DTK MML HPA FTS PNJ PHR TMS CEO
```

- [ ] 111. **PGB** — NGÂN HÀNG THƯƠNG MẠI CỔ PHẦN THỊNH VƯỢNG VÀ PHÁT TRIỂN (UPCOM) · 6.673 tỷ · 8 file, 406 trang
- [ ] 112. **DIG** — Tổng công ty Đầu tư phát triển Xây dựng (HOSE) · 6.627 tỷ · 16 file, 968 trang
- [ ] 113. **DTK** — Tổng công ty Điện lực TKV - CTCP (HNX) · 6.623 tỷ · 16 file, 691 trang
- [ ] 114. **MML** — Công ty Cổ phần Masan MEATLife (UPCOM) · 6.621 tỷ · 16 file, 654 trang
- [ ] 115. **HPA** — CTCP Phát triển Nông nghiệp Hòa Phát (HOSE) · 6.527 tỷ · 12 file, 276 trang
- [ ] 116. **FTS** — Công ty Cổ phần Chứng khoán FPT (HOSE) · 6.479 tỷ · 8 file, 647 trang
- [ ] 117. **PNJ** — Công ty Cổ phần Vàng bạc đá quý Phú Nhuận (HOSE) · 6.243 tỷ · 16 file, 625 trang
- [ ] 118. **PHR** — Công ty Cổ phần Cao su Phước Hòa (HOSE) · 6.122 tỷ · 16 file, 740 trang
- [ ] 119. **TMS** — CÔNG TY CỔ PHẦN TRANSIMEX (HOSE) · 6.117 tỷ · 16 file, 632 trang
- [ ] 120. **CEO** — Công ty Cổ phần Tập Đoàn C.E.O (HNX) · 5.839 tỷ · 16 file, 496 trang

## Đợt 13 (hạng 121–130, 5.817 trang)

```
/bctc-pdf-to-md HDG DBC TVN CTS VCR SCG TAH SGB SEA TOS
```

- [ ] 121. **HDG** — Công ty Cổ phần Tập đoàn Hà Đô (HOSE) · 5.799 tỷ · 16 file, 694 trang
- [ ] 122. **DBC** — Công ty Cổ phần Tập đoàn Dabaco Việt Nam (HOSE) · 5.711 tỷ · 16 file, 422 trang
- [ ] 123. **TVN** — Tổng công ty Thép Việt Nam - CTCP (UPCOM) · 5.701 tỷ · 16 file, 969 trang
- [ ] 124. **CTS** — Công Ty Cổ Phần Chứng Khoán VietinBank (HOSE) · 5.649 tỷ · 9 file, 636 trang
- [ ] 125. **VCR** — Công ty Cổ phần đầu tư và phát triển du lịch ITC (UPCOM) · 5.628 tỷ · 8 file, 218 trang
- [ ] 126. **SCG** — Công ty Cổ phần Tập đoàn Xây dựng SCG (HNX) · 5.483 tỷ · 16 file, 549 trang
- [ ] 127. **TAH** — Cổ phiếu Công ty cổ phần Thương mại Dịch vụ Giấy Thuận An (UPCOM) · 5.481 tỷ · 8 file, 146 trang
- [ ] 128. **SGB** — NGÂN HÀNG THƯƠNG MẠI CỔ PHẦN SÀI GÒN CÔNG THƯƠNG (UPCOM) · 5.422 tỷ · 16 file, 782 trang
- [ ] 129. **SEA** — Tổng Công ty Thủy sản Việt Nam – Công ty cổ phần (UPCOM) · 5.325 tỷ · 16 file, 673 trang
- [ ] 130. **TOS** — Công ty Cổ phần Dịch vụ biển Tân Cảng (UPCOM) · 5.306 tỷ · 16 file, 728 trang

## Đợt 14 (hạng 131–140, 6.077 trang)

```
/bctc-pdf-to-md CMG VGT TLG VIF HNG HNA NKG MPC SBH GEG
```

- [ ] 131. **CMG** — Công ty Cổ phần Tập đoàn Công nghệ CMC (HOSE) · 5.213 tỷ · 14 file, 431 trang
- [ ] 132. **VGT** — Tập đoàn Dệt May Việt Nam (UPCOM) · 5.210 tỷ · 16 file, 593 trang
- [ ] 133. **TLG** — Công ty Cổ phần Tập đoàn Thiên Long (HOSE) · 5.184 tỷ · 16 file, 901 trang
- [ ] 134. **VIF** — Tổng công ty Lâm nghiệp Việt Nam - Công ty cổ phần (HNX) · 5.110 tỷ · 16 file, 514 trang
- [ ] 135. **HNG** — Công ty Cổ phần Nông nghiệp Quốc tế Hoàng Anh Gia Lai (UPCOM) · 5.002 tỷ · 16 file, 625 trang
- [ ] 136. **HNA** — Công ty cổ phần Thủy điện Hủa Na (HOSE) · 4.940 tỷ · 8 file, 393 trang
- [ ] 137. **NKG** — Công ty Cổ phần Thép Nam Kim (HOSE) · 4.751 tỷ · 16 file, 644 trang
- [ ] 138. **MPC** — Công ty cổ phần Tập đoàn Thủy sản Minh Phú (UPCOM) · 4.727 tỷ · 16 file, 547 trang
- [ ] 139. **SBH** — Công ty Cổ phần Thủy điện Sông Ba Hạ (UPCOM) · 4.722 tỷ · 8 file, 356 trang
- [ ] 140. **GEG** — Công ty Cổ phần Điện Gia Lai (HOSE) · 4.695 tỷ · 16 file, 1.073 trang

## Đợt 15 (hạng 141–150, 5.392 trang)

```
/bctc-pdf-to-md HT1 QTP TID VCS ANV DVN DHT CHP PAN HND
```

- [ ] 141. **HT1** — Công ty cổ phần xi măng VICEM Hà Tiên (HOSE) · 4.579 tỷ · 16 file, 471 trang
- [ ] 142. **QTP** — Công ty Cổ phần Nhiệt điện Quảng Ninh (UPCOM) · 4.499 tỷ · 8 file, 336 trang
- [ ] 143. **TID** — Công ty cổ phần Tổng công ty Tín Nghĩa (UPCOM) · 4.490 tỷ · 16 file, 657 trang
- [ ] 144. **VCS** — Công ty Cổ phần VICOSTONE (HNX) · 4.448 tỷ · 16 file, 564 trang
- [ ] 145. **ANV** — Công ty TNHH Amicogen Nam Việt (HOSE) · 4.367 tỷ · 16 file, 744 trang
- [ ] 146. **DVN** — Tổng công ty Dược Việt Nam - CTCP (UPCOM) · 4.263 tỷ · 16 file, 758 trang
- [ ] 147. **DHT** — Công ty Cổ phần Dược phẩm Hà Tây (HNX) · 4.185 tỷ · 16 file, 406 trang
- [ ] 148. **CHP** — Công ty Cổ phần Thủy điện miền Trung (HOSE) · 4.131 tỷ · 8 file, 507 trang
- [ ] 149. **PAN** — Công ty Cổ phần Tập đoàn PAN (HOSE) · 4.061 tỷ · 16 file, 665 trang
- [ ] 150. **HND** — Công ty Cổ phần Nhiệt điện Hải Phòng (UPCOM) · 3.953 tỷ · 8 file, 284 trang

## Đợt 16 (hạng 151–160, 4.707 trang)

```
/bctc-pdf-to-md SAS DBD IJC SCS PDN VSC IMP PGS BFC SGP
```

- [ ] 151. **SAS** — Công ty Dịch vụ Hàng không sân bay Tân Sơn Nhất (UPCOM) · 3.939 tỷ · 8 file, 300 trang
- [ ] 152. **DBD** — Công ty Cổ phần Dược - Trang thiết bị Y tế Bình Định (Bidiphar) (HOSE) · 3.917 tỷ · 16 file, 405 trang
- [ ] 153. **IJC** — Công ty Cổ phần Phát triển Hạ tầng Kỹ thuật (HOSE) · 3.903 tỷ · 17 file, 737 trang
- [ ] 154. **SCS** — Công ty Cổ phần Dịch vụ Hàng hóa Sài Gòn (HOSE) · 3.866 tỷ · 8 file, 347 trang
- [ ] 155. **PDN** — Công ty Cổ phần Cảng Đồng Nai (HOSE) · 3.862 tỷ · 8 file, 496 trang
- [ ] 156. **VSC** — Công ty Cổ phần Container Việt Nam (HOSE) · 3.856 tỷ · 16 file, 475 trang
- [ ] 157. **IMP** — Công ty Cổ phần dược phẩm Imexpharm (HOSE) · 3.850 tỷ · 8 file, 560 trang
- [ ] 158. **PGS** — Công ty cổ phần kinh doanh khí miền nam (HNX) · 3.765 tỷ · 16 file, 268 trang
- [ ] 159. **BFC** — Công ty Cổ phần Phân bón Bình Điền (HOSE) · 3.722 tỷ · 16 file, 542 trang
- [ ] 160. **SGP** ⚠ — Công ty Cổ phần Cảng Sài Gòn (UPCOM) · 3.516 tỷ · 16 file, 577 trang

## Đợt 17 (hạng 161–170, 5.266 trang)

```
/bctc-pdf-to-md VNR DHC VC3 NAF TMP BIC SHP AST VCP DPG
```

- [ ] 161. **VNR** — Tổng Công ty Cổ phần tái bảo hiểm quốc gia Việt Nam (HNX) · 3.476 tỷ · 16 file, 390 trang
- [ ] 162. **DHC** — Công ty Cổ phần Đông Hải Bến Tre (HOSE) · 3.454 tỷ · 16 file, 574 trang
- [ ] 163. **VC3** — CÔNG TY CỔ PHẦN TẬP ĐOÀN NAM MÊ KÔNG (HNX) · 3.422 tỷ · 16 file, 499 trang
- [ ] 164. **NAF** — Công ty Cổ phần Nafoods Group (HOSE) · 3.334 tỷ · 16 file, 468 trang
- [ ] 165. **TMP** — Công ty Cổ phần Thủy điện Thác Mơ (HOSE) · 3.290 tỷ · 16 file, 528 trang
- [ ] 166. **BIC** — Tổng Công ty Cổ phần Bảo Hiểm Ngân hàng Đầu tư và Phát triển Việt Nam (HOSE) · 3.263 tỷ · 16 file, 461 trang
- [ ] 167. **SHP** — Công ty Cổ phần Thủy điện miền Nam (HOSE) · 3.137 tỷ · 8 file, 215 trang
- [ ] 168. **AST** — Công ty Cổ phần Dịch vụ Hàng không Taseco (HOSE) · 3.110 tỷ · 16 file, 852 trang
- [ ] 169. **VCP** — Công ty Cổ phần Đầu tư Xây dựng và Phát triển Năng lượng Vinaconex (UPCOM) · 3.097 tỷ · 16 file, 301 trang
- [ ] 170. **DPG** — Công ty Cổ phần Tập đoàn Đạt Phương (HOSE) · 3.095 tỷ · 16 file, 978 trang

## Đợt 18 (hạng 171–180, 6.103 trang)

```
/bctc-pdf-to-md SZC CLI DVV HHS LSG IPA TVS BWS NTC DPR
```

- [ ] 171. **SZC** — Công ty cổ phần Sonadezi Châu Đức (HOSE) · 3.042 tỷ · 15 file, 678 trang
- [ ] 172. **CLI** — Công ty cổ phần Tập đoàn CNCTech (UPCOM) · 3.033 tỷ · 9 file, 454 trang
- [ ] 173. **DVV** — Công ty cổ phần DatViet VAC Group Holdings (HOSE) · 2.997 tỷ · 6 file, 211 trang
- [ ] 174. **HHS** — Công ty Cổ phần Đầu tư - Dịch vụ Hoàng Huy (HOSE) · 2.929 tỷ · 16 file, 1.147 trang
- [ ] 175. **LSG** — Công ty Cổ phần Bất động sản Sài Gòn VI NA (UPCOM) · 2.927 tỷ · 8 file, 287 trang
- [ ] 176. **IPA** — Công ty Cổ phần Tập đoàn đầu tư I.P.A (HNX) · 2.926 tỷ · 16 file, 694 trang
- [ ] 177. **TVS** — Công ty Cổ phần Chứng Khoán Thiên Việt (HOSE) · 2.923 tỷ · 16 file, 1.429 trang
- [ ] 178. **BWS** — Công ty cổ phần Cấp nước Bà Rịa - Vũng Tàu (UPCOM) · 2.910 tỷ · 8 file, 231 trang
- [ ] 179. **NTC** — Công ty cổ phần Khu Công nghiệp Nam Tân Uyên (HOSE) · 2.904 tỷ · 8 file, 366 trang
- [ ] 180. **DPR** — Công ty Cổ phần Cao su Đồng Phú (HOSE) · 2.902 tỷ · 16 file, 606 trang

## Đợt 19 (hạng 181–190, 4.730 trang)

```
/bctc-pdf-to-md DVP PRE TDP DNP BMS PTB LLM CDN MCM MIG
```

- [ ] 181. **DVP** — Công ty Cổ phần Đầu tư và Phát triển cảng Đình Vũ (HOSE) · 2.880 tỷ · 8 file, 276 trang
- [ ] 182. **PRE** — Tổng công ty cổ phần Tái bảo hiểm Hà Nội (HNX) · 2.829 tỷ · 12 file, 598 trang
- [ ] 183. **TDP** — Công ty cổ phần Thuận Đức (HOSE) · 2.819 tỷ · 16 file, 497 trang
- [ ] 184. **DNP** — Công ty Cổ phần DNP Holding (HNX) · 2.791 tỷ · 16 file, 508 trang
- [ ] 185. **BMS** ⚠ — Công ty Cổ phần Chứng Khoán Bảo Minh (UPCOM) · 2.754 tỷ · 8 file, 222 trang
- [ ] 186. **PTB** — Công ty cổ phần Phú Tài (HOSE) · 2.751 tỷ · 16 file, 773 trang
- [ ] 187. **LLM** ⚠ — Tổng công ty lắp máy Việt Nam - Công ty Cổ phần (UPCOM) · 2.721 tỷ · 16 file, 515 trang
- [ ] 188. **CDN** — Công ty Cổ phần Cảng Đà Nẵng (HNX) · 2.703 tỷ · 10 file, 379 trang
- [ ] 189. **MCM** — CÔNG TY CỔ PHẦN GIỐNG BÒ SỮA MỘC CHÂU (HOSE) · 2.673 tỷ · 8 file, 312 trang
- [ ] 190. **MIG** — Tổng Công ty Cổ phần Bảo Hiểm Quân Đội (HOSE) · 2.665 tỷ · 8 file, 650 trang

## Đợt 20 (hạng 191–200, 6.005 trang)

```
/bctc-pdf-to-md QCG PGI TRA SHI AGR PHS SAM VUG VVS PPC
```

- [ ] 191. **QCG** — Công ty Cổ phần Quốc Cường Gia Lai (HOSE) · 2.630 tỷ · 16 file, 619 trang
- [ ] 192. **PGI** ⚠ — Tổng Công ty Cổ phần Bảo hiểm Petrolimex (HOSE) · 2.573 tỷ · 8 file, 270 trang
- [ ] 193. **TRA** — Công ty Cổ phần Traphaco (HOSE) · 2.528 tỷ · 16 file, 477 trang
- [ ] 194. **SHI** — Công ty Cổ phần Quốc tế Sơn Hà (HOSE) · 2.481 tỷ · 16 file, 807 trang
- [ ] 195. **AGR** — Công ty Cổ phần Chứng khoán Agribank (HOSE) · 2.468 tỷ · 9 file, 452 trang
- [ ] 196. **PHS** — Công ty Cổ phần Chứng khoán Phú Hưng (UPCOM) · 2.425 tỷ · 12 file, 557 trang
- [ ] 197. **SAM** — Công ty Cổ phần SAM HOLDINGS (HOSE) · 2.412 tỷ · 16 file, 564 trang
- [ ] 198. **VUG** — Cổ phiếu CTCP Thủy sản Việt Úc (UPCOM) · 2.397 tỷ · 13 file, 911 trang
- [ ] 199. **VVS** — CÔNG TY CỔ PHẦN ĐẦU TƯ PHÁT TRIỂN MÁY VIỆT NAM (HOSE) · 2.394 tỷ · 13 file, 894 trang
- [ ] 200. **PPC** — Công ty Cổ phần Nhiệt điện Phả Lại (HOSE) · 2.392 tỷ · 8 file, 454 trang

## Đợt 21 (hạng 201–210, 4.882 trang)

```
/bctc-pdf-to-md DHB TSJ CSV DTP OCH VLB CQN CDC DXS PRT
```

- [ ] 201. **DHB** — Công ty Cổ phần Phân đạm và Hóa chất Hà Bắc (UPCOM) · 2.365 tỷ · 8 file, 262 trang
- [ ] 202. **TSJ** — Công ty Cổ phần Du lịch Dịch vụ Hà Nội (UPCOM) · 2.349 tỷ · 8 file, 205 trang
- [ ] 203. **CSV** — Công ty Cổ phần hóa chất cơ bản Miền Nam (HOSE) · 2.343 tỷ · 16 file, 835 trang
- [ ] 204. **DTP** — Công ty cổ phần Dược phẩm CPC1 Hà Nội (UPCOM) · 2.313 tỷ · 8 file, 232 trang
- [ ] 205. **OCH** — Công ty Cổ phần One Capital Hospitality (HNX) · 2.277 tỷ · 16 file, 617 trang
- [ ] 206. **VLB** — Công ty Cổ phần Xây dựng và Sản xuất vật liệu xây dựng Biên Hòa (UPCOM) · 2.250 tỷ · 8 file, 219 trang
- [ ] 207. **CQN** — Công ty cổ phần Cảng Quảng Ninh (UPCOM) · 2.235 tỷ · 8 file, 248 trang
- [ ] 208. **CDC** — Công ty Cổ phần Chương Dương (HOSE) · 2.216 tỷ · 16 file, 798 trang
- [ ] 209. **DXS** — Công ty Cổ phần Dịch vụ Bất động sản Đất Xanh (HOSE) · 2.212 tỷ · 16 file, 774 trang
- [ ] 210. **PRT** — Tổng Công ty cổ phần Sản xuất – Xuất nhập khẩu Bình Dương (UPCOM) · 2.197 tỷ · 16 file, 692 trang

## Đợt 22 (hạng 211–220, 6.167 trang)

```
/bctc-pdf-to-md VDS TRC LIC TTD VGV HDC VLC BGE HTM VFC
```

- [ ] 211. **VDS** — Công ty Cổ phần Chứng khoán Rồng Việt (VDSC) (HOSE) · 2.190 tỷ · 17 file, 903 trang
- [ ] 212. **TRC** — Công ty Cổ phần Cao su Tây Ninh (HOSE) · 2.166 tỷ · 16 file, 340 trang
- [ ] 213. **LIC** — Tổng Công ty LICOGI - CTCP (UPCOM) · 2.165 tỷ · 16 file, 833 trang
- [ ] 214. **TTD** — Công ty cổ phần Bệnh viện Tim Tâm Đức (UPCOM) · 2.162 tỷ · 8 file, 273 trang
- [ ] 215. **VGV** — Tổng Công ty Tư vấn Xây dựng Việt Nam - CTCP (UPCOM) · 2.146 tỷ · 16 file, 575 trang
- [ ] 216. **HDC** — Công ty Cổ phần Phát triển nhà Bà Rịa-Vũng Tàu (HOSE) · 2.129 tỷ · 16 file, 821 trang
- [ ] 217. **VLC** ⚠ — Tổng Công ty Chăn nuôi Việt Nam - CTCP (UPCOM) · 2.121 tỷ · 16 file, 538 trang
- [ ] 218. **BGE** — Công ty cổ phần BCG Energy (UPCOM) · 2.117 tỷ · 14 file, 837 trang
- [ ] 219. **HTM** — Tổng Công ty Thương Mại Hà Nội - Công ty cổ phần (UPCOM) · 2.086 tỷ · 16 file, 430 trang
- [ ] 220. **VFC** — Công ty Cổ phần Vinafco (UPCOM) · 2.031 tỷ · 16 file, 617 trang

## Đợt 23 (hạng 221–230, 4.098 trang)

```
/bctc-pdf-to-md VPD PPH TNG PTI PGD NCT DDV TBC FMC DSP
```

- [ ] 221. **VPD** — Công ty Cổ phần Phát triển Điện Lực Việt Nam (HOSE) · 2.025 tỷ · 8 file, 290 trang
- [ ] 222. **PPH** ⚠ — Tổng Công ty Cổ phần Phong Phú (UPCOM) · 2.025 tỷ · 16 file, 462 trang
- [ ] 223. **TNG** — Công ty Cổ phần Đầu tư và Thương mại TNG (HNX) · 2.008 tỷ · 8 file, 135 trang
- [ ] 224. **PTI** — Tổng Công ty Cổ phần bảo hiểm bưu điện (HNX) · 1.978 tỷ · 16 file, 471 trang
- [ ] 225. **PGD** — Công ty Cổ phần Phân phối khí Thấp áp Dầu khí Việt Nam (HOSE) · 1.975 tỷ · 8 file, 197 trang
- [ ] 226. **NCT** — Công ty Cổ phần dịch vụ hàng hóa Nội Bài (HOSE) · 1.965 tỷ · 8 file, 531 trang
- [ ] 227. **DDV** — Công ty Cổ phần DAP - VINACHEM (UPCOM) · 1.946 tỷ · 8 file, 316 trang
- [ ] 228. **TBC** — Công ty Cổ phần Thủy điện Thác Bà (HOSE) · 1.937 tỷ · 16 file, 819 trang
- [ ] 229. **FMC** — Công ty Cổ phần Thực phẩm Sao Ta (HOSE) · 1.932 tỷ · 16 file, 579 trang
- [ ] 230. **DSP** — Công ty Cổ phần Dịch vụ Du lịch Phú Thọ (UPCOM) · 1.899 tỷ · 8 file, 298 trang

## Đợt 24 (hạng 231–240, 5.669 trang)

```
/bctc-pdf-to-md BMI KHG PXL FIC PAT TTA CTF VIT SGN NBB
```

- [ ] 231. **BMI** — Tổng Công ty Cổ phần Bảo Minh (HOSE) · 1.888 tỷ · 8 file, 574 trang
- [ ] 232. **KHG** — Công ty Cổ phần Tập đoàn Khải Hoàn Land (HOSE) · 1.888 tỷ · 16 file, 595 trang
- [ ] 233. **PXL** — Công ty cổ phần Đầu tư Khu công nghiệp Dầu khí Long Sơn (UPCOM) · 1.818 tỷ · 8 file, 190 trang
- [ ] 234. **FIC** — Tổng Công ty Vật liệu Xây dựng số 1 – Công ty cổ phần (UPCOM) · 1.816 tỷ · 16 file, 1.467 trang
- [ ] 235. **PAT** — Công ty cổ phần Phốt pho Apatit Việt Nam (UPCOM) · 1.808 tỷ · 8 file, 254 trang
- [ ] 236. **TTA** — Công ty Cổ phần Đầu tư Xây dựng và Phát triển Trường Thành (HOSE) · 1.784 tỷ · 8 file, 355 trang
- [ ] 237. **CTF** — Công Ty Cổ Phần Ô Tô Bình Triệu (HOSE) · 1.779 tỷ · 16 file, 688 trang
- [ ] 238. **VIT** — Công ty Cổ phần Viglacera Tiên Sơn (HNX) · 1.779 tỷ · 9 file, 284 trang
- [ ] 239. **SGN** — Công ty cổ phần Phục vụ Mặt đất Sài Gòn (HOSE) · 1.739 tỷ · 16 file, 567 trang
- [ ] 240. **NBB** — Công ty Cổ phần đầu tư Năm Bảy Bảy (HOSE) · 1.718 tỷ · 16 file, 695 trang

## Đợt 25 (hạng 241–250, 4.356 trang)

```
/bctc-pdf-to-md HPW DSC CRE SWC VTZ VGG TV2 SVC PVP RAL
```

- [ ] 241. **HPW** — Công ty cổ phần Cấp nước Hải Phòng (UPCOM) · 1.707 tỷ · 16 file, 351 trang
- [ ] 242. **DSC** — Công ty cổ phần chứng khoán DSC (HOSE) · 1.698 tỷ · 8 file, 258 trang
- [ ] 243. **CRE** — Công ty Cổ phần Bất động sản Thế kỷ (HOSE) · 1.692 tỷ · 16 file, 639 trang
- [ ] 244. **SWC** — Tổng Công ty Cổ phần Đường sông Miền Nam (UPCOM) · 1.678 tỷ · 16 file, 618 trang
- [ ] 245. **VTZ** — Công ty Cổ phần Sản xuất và Thương mại Nhựa Việt Thành (HNX) · 1.676 tỷ · 16 file, 431 trang
- [ ] 246. **VGG** — Tổng Công ty Cổ phần may Việt Tiến (UPCOM) · 1.658 tỷ · 16 file, 342 trang
- [ ] 247. **TV2** — Công ty Cổ phần Tư vấn Xây dựng điện 2 (HOSE) · 1.648 tỷ · 15 file, 659 trang
- [ ] 248. **SVC** — Công ty Cổ phần dịch vụ tổng hợp Sài Gòn (HOSE) · 1.637 tỷ · 16 file, 503 trang
- [ ] 249. **PVP** — Công ty cổ phần Vận tải Dầu khí Thái Bình Dương (HOSE) · 1.628 tỷ · 8 file, 171 trang
- [ ] 250. **RAL** — Công ty Cổ phần Bóng đèn Phích nước Rạng Đông (HOSE) · 1.620 tỷ · 8 file, 384 trang

## Đợt 26 (hạng 251–260, 4.965 trang)

```
/bctc-pdf-to-md GDA BVS DCF PMW VFG TLP MZG APF ND2 MVB
```

- [ ] 251. **GDA** — Công ty cổ phần Tôn Đông Á (HOSE) · 1.617 tỷ · 16 file, 517 trang
- [ ] 252. **BVS** — Công ty Cổ phần Chứng khoán Bảo Việt (HNX) · 1.603 tỷ · 8 file, 413 trang
- [ ] 253. **DCF** — Công ty Cổ phần Xây dựng và Thiết kế Số 1 (UPCOM) · 1.603 tỷ · 16 file, 1.138 trang
- [ ] 254. **PMW** — Công ty cổ phần Cấp nước Phú Mỹ (UPCOM) · 1.577 tỷ · 8 file, 222 trang
- [ ] 255. **VFG** — Công ty Cổ phần Khử trùng Việt Nam (HOSE) · 1.564 tỷ · 16 file, 417 trang
- [ ] 256. **TLP** — Tổng công ty Thương mại Xuất nhập khẩu Thanh Lễ – CTCP (UPCOM) · 1.538 tỷ · 16 file, 390 trang
- [ ] 257. **MZG** — CÔNG TY CỔ PHẦN MIZA (HOSE) · 1.534 tỷ · 16 file, 502 trang
- [ ] 258. **APF** ⚠ — Công ty Cổ phần Nông sản Thực phẩm Quảng Ngãi (UPCOM) · 1.528 tỷ · 16 file, 449 trang
- [ ] 259. **ND2** — Công ty Cổ phần Đầu tư và Phát triển điện miền Bắc 2 (UPCOM) · 1.515 tỷ · 8 file, 410 trang
- [ ] 260. **MVB** — Tổng công ty Công nghiệp mỏ Việt Bắc TKV_CTCP (HNX) · 1.502 tỷ · 16 file, 507 trang

## Đợt 27 (hạng 261–270, 5.670 trang)

```
/bctc-pdf-to-md IFS HTG BCF TCM PLC C4G SCR OPC ASM FCN
```

- [ ] 261. **IFS** — Công ty Cổ phần Thực phẩm Quốc Tế (UPCOM) · 1.473 tỷ · 8 file, 236 trang
- [ ] 262. **HTG** — Tổng Công ty Cổ phần Dệt may Hòa Thọ (HOSE) · 1.462 tỷ · 16 file, 543 trang
- [ ] 263. **BCF** ⚠ — Công ty Cổ phần Thực phẩm Bích Chi (HNX) · 1.445 tỷ · 16 file, 544 trang
- [ ] 264. **TCM** — Công ty Cổ phần Dệt may - Đầu tư - Thương mại Thành Công (HOSE) · 1.435 tỷ · 16 file, 585 trang
- [ ] 265. **PLC** — Tổng Công ty Hóa dầu Petrolimex - CTCP (HNX) · 1.422 tỷ · 16 file, 470 trang
- [ ] 266. **C4G** — Công ty cổ phần Tập đoàn CIENCO4 (UPCOM) · 1.418 tỷ · 16 file, 502 trang
- [ ] 267. **SCR** — Công ty Cổ phần Địa ốc Sài Gòn Thương Tín (HOSE) · 1.417 tỷ · 16 file, 875 trang
- [ ] 268. **OPC** — Công ty Cổ phần Dược phẩm OPC (HOSE) · 1.416 tỷ · 18 file, 677 trang
- [ ] 269. **ASM** — Công ty Cổ phần Tập đoàn Sao Mai (HOSE) · 1.401 tỷ · 16 file, 781 trang
- [ ] 270. **FCN** — Công ty Cổ phần FECON (HOSE) · 1.398 tỷ · 16 file, 457 trang

## Đợt 28 (hạng 271–280, 4.419 trang)

```
/bctc-pdf-to-md CLC CMM SZB SGT VES SBA LHC APH SBB CLM
```

- [ ] 271. **CLC** — Công ty Cổ phần Cát Lợi (HOSE) · 1.381 tỷ · 8 file, 262 trang
- [ ] 272. **CMM** — Công ty Cổ phần Camimex (UPCOM) · 1.371 tỷ · 16 file, 671 trang
- [ ] 273. **SZB** — Công ty cổ phần Sonadezi Long Bình (HNX) · 1.368 tỷ · 8 file, 272 trang
- [ ] 274. **SGT** — Công ty Cổ phần Công nghệ Viễn thông Sài Gòn (HOSE) · 1.363 tỷ · 16 file, 914 trang
- [ ] 275. **VES** — Công ty Cổ phần Tập đoàn VinaLiving (UPCOM) · 1.359 tỷ · 1 file, 25 trang
- [ ] 276. **SBA** — Công ty Cổ phần Sông Ba (HOSE) · 1.343 tỷ · 8 file, 204 trang
- [ ] 277. **LHC** — Công ty Cổ phần Đầu tư và Xây dựng Thủy lợi Lâm Đồng (HNX) · 1.339 tỷ · 16 file, 589 trang
- [ ] 278. **APH** — Công ty cổ phần Tập đoàn An Phát Holdings (HOSE) · 1.332 tỷ · 16 file, 581 trang
- [ ] 279. **SBB** — Công ty Cổ phần Tập đoàn Bia Sài Gòn Bình Tây (UPCOM) · 1.330 tỷ · 16 file, 583 trang
- [ ] 280. **CLM** — Công ty cổ phần Xuất nhập khẩu Than - Vinacomin (HNX) · 1.330 tỷ · 8 file, 318 trang

## Đợt 29 (hạng 281–290, 3.934 trang)

```
/bctc-pdf-to-md VAV SBM DHD BSA SZL VOS QNP YEG SEB HHC
```

- [ ] 281. **VAV** — Công ty cổ phần VIWACO (UPCOM) · 1.330 tỷ · 11 file, 275 trang
- [ ] 282. **SBM** — Công ty cổ phần Đầu tư Phát triển Bắc Minh (UPCOM) · 1.329 tỷ · 8 file, 263 trang
- [ ] 283. **DHD** — Công ty Cổ phần Dược Vật tư Y tế Hải Dương (UPCOM) · 1.312 tỷ · 15 file, 486 trang
- [ ] 284. **BSA** — Công ty Cổ phần Thủy Điện Buôn Đôn (UPCOM) · 1.304 tỷ · 8 file, 210 trang
- [ ] 285. **SZL** — Công ty Cổ phần Sonadezi Long Thành (HOSE) · 1.297 tỷ · 8 file, 299 trang
- [ ] 286. **VOS** — Công ty Cổ phần Vận tải biển Việt Nam (HOSE) · 1.291 tỷ · 16 file, 578 trang
- [ ] 287. **QNP** — Công ty Cổ phần Cảng Quy Nhơn (HOSE) · 1.285 tỷ · 16 file, 455 trang
- [ ] 288. **YEG** — Công ty cổ phần Tập đoàn Yeah1 (HOSE) · 1.280 tỷ · 16 file, 871 trang
- [ ] 289. **SEB** — Công ty Cổ phần Đầu tư và Phát triển điện miền Trung (HNX) · 1.280 tỷ · 16 file, 349 trang
- [ ] 290. **HHC** — Công ty Cổ phần Bánh kẹo Hải Hà (HNX) · 1.276 tỷ · 8 file, 148 trang

## Đợt 30 (hạng 291–300, 3.028 trang)

```
/bctc-pdf-to-md VDP DP3 LBM TRV KSB DRC LHG HWS LIX S4A
```

- [ ] 291. **VDP** — Công ty Cổ phần Dược phẩm Trung ương Vidipha (HOSE) · 1.276 tỷ · 8 file, 274 trang
- [ ] 292. **DP3** — Công ty Cổ phần Dược phẩm Trung ương 3 (HNX) · 1.273 tỷ · 8 file, 183 trang
- [ ] 293. **LBM** — Công ty Cổ phần Khoáng sản và Vật liệu Xây dựng Lâm Đồng (HOSE) · 1.270 tỷ · 16 file, 429 trang
- [ ] 294. **TRV** — Công ty cổ phần Vận tải Đường sắt (UPCOM) · 1.269 tỷ · 8 file, 194 trang
- [ ] 295. **KSB** — Công ty Cổ phần Khoáng sản và Xây dựng Bình Dương (HOSE) · 1.259 tỷ · 16 file, 341 trang
- [ ] 296. **DRC** — Công ty Cổ phần Cao Su Đà Nẵng (HOSE) · 1.252 tỷ · 8 file, 392 trang
- [ ] 297. **LHG** — Công ty Cổ phần Long Hậu (HOSE) · 1.248 tỷ · 8 file, 254 trang
- [ ] 298. **HWS** — Công ty Cổ phần Cấp nước Huế (UPCOM) · 1.241 tỷ · 8 file, 235 trang
- [ ] 299. **LIX** — Công ty Cổ phần Bột giặt Lix (HOSE) · 1.225 tỷ · 8 file, 534 trang
- [ ] 300. **S4A** — Công ty Cổ phần Thủy điện Sê San 4A (HOSE) · 1.203 tỷ · 8 file, 192 trang

## Đợt 31 (hạng 301–310, 4.772 trang)

```
/bctc-pdf-to-md STK NTL NCG HAC HGM VFS DRG ELC NET SMB
```

- [ ] 301. **STK** — Công ty Cổ phần Sợi thế kỷ (HOSE) · 1.202 tỷ · 16 file, 553 trang
- [ ] 302. **NTL** — Công ty Cổ phần Phát triển đô thị Từ Liêm (HOSE) · 1.202 tỷ · 8 file, 207 trang
- [ ] 303. **NCG** — Công Ty Cổ Phần Đầu Tư Anova Agri (UPCOM) · 1.198 tỷ · 16 file, 643 trang
- [ ] 304. **HAC** — Công ty cổ phần Chứng khoán Hải Phòng (UPCOM) · 1.188 tỷ · 8 file, 438 trang
- [ ] 305. **HGM** — Công ty Cổ phần Cơ khí và Khoáng sản Hà Giang (HNX) · 1.184 tỷ · 8 file, 169 trang
- [ ] 306. **VFS** — Công ty cổ phần chứng khoán Nhất Việt (HNX) · 1.170 tỷ · 8 file, 300 trang
- [ ] 307. **DRG** — Công ty Cổ phân cao su Đắk Lắk (UPCOM) · 1.169 tỷ · 16 file, 717 trang
- [ ] 308. **ELC** — Công ty Cổ phần Công nghệ - viễn thông ELCOM (HOSE) · 1.166 tỷ · 16 file, 946 trang
- [ ] 309. **NET** — Công ty Cổ phần Bột giặt Net (HNX) · 1.140 tỷ · 8 file, 280 trang
- [ ] 310. **SMB** — Công ty Cổ phần Bia Sài Gòn - Miền Trung (HOSE) · 1.137 tỷ · 16 file, 519 trang

## Đợt 32 (hạng 311–320, 3.169 trang)

```
/bctc-pdf-to-md SLS VSN MVC CLX PMC TMG LAS CTI AAN TMB
```

- [ ] 311. **SLS** — Công ty Cổ phần Mía đường Sơn La (HNX) · 1.136 tỷ · 11 file, 297 trang
- [ ] 312. **VSN** — Công ty cổ phần Việt Nam Kỹ Nghệ Súc Sản (UPCOM) · 1.133 tỷ · 8 file, 285 trang
- [ ] 313. **MVC** — Công ty cổ phần Vật liệu và Xây dựng Bình Dương (UPCOM) · 1.129 tỷ · 16 file, 392 trang
- [ ] 314. **CLX** — Công ty cổ phần Xuất nhập khẩu và đầu tư Chợ Lớn (Cholimex) (UPCOM) · 1.125 tỷ · 16 file, 456 trang
- [ ] 315. **PMC** — Công ty Cổ phần Dược phẩm dược liệu Pharmedic (HNX) · 1.123 tỷ · 8 file, 162 trang
- [ ] 316. **TMG** — Công ty cổ phần Kim loại màu Thái Nguyên - Vimico (UPCOM) · 1.116 tỷ · 8 file, 268 trang
- [ ] 317. **LAS** — Công ty Cổ phần Supe Phốt phát và Hóa chất Lâm Thao (HNX) · 1.106 tỷ · 8 file, 243 trang
- [ ] 318. **CTI** — Công ty Cổ phần Đầu tư Phát triển Cường Thuận IDICO (HOSE) · 1.102 tỷ · 16 file, 653 trang
- [ ] 319. **AAN** ⚠ — Công ty Cổ phần Lương thực A An (HOSE) · 1.100 tỷ · 1 file, 0 trang
- [ ] 320. **TMB** — Công ty Cổ phần Kinh doanh Than miền Bắc - Vinacomin (HNX) · 1.099 tỷ · 13 file, 413 trang

## Đợt 33 (hạng 321–330, 5.131 trang)

```
/bctc-pdf-to-md VEC VGS GHC SCL MTA CVT NHH LCG IDI TIS
```

- [ ] 321. **VEC** — Tổng Công ty Cổ phần Điện tử và Tin học Việt Nam (UPCOM) · 1.099 tỷ · 16 file, 508 trang
- [ ] 322. **VGS** — Công ty Cổ phần Ống thép Việt Đức VG PIPE (HNX) · 1.089 tỷ · 16 file, 550 trang
- [ ] 323. **GHC** — Công ty Cổ phần Thủy điện Gia Lai (HOSE) · 1.075 tỷ · 10 file, 302 trang
- [ ] 324. **SCL** — Công ty Cổ phần Sông Đà Cao Cường (UPCOM) · 1.069 tỷ · 15 file, 398 trang
- [ ] 325. **MTA** — Tổng Công ty Khoáng sản và Thương mại Hà Tĩnh - CTCP (UPCOM) · 1.062 tỷ · 16 file, 695 trang
- [ ] 326. **CVT** — Công ty Cổ phần CMC (HOSE) · 1.055 tỷ · 16 file, 501 trang
- [ ] 327. **NHH** — Công ty Cổ phần Nhựa Hà Nội (HOSE) · 1.051 tỷ · 16 file, 507 trang
- [ ] 328. **LCG** — CÔNG TY CỔ PHẦN LIZEN (HOSE) · 1.047 tỷ · 16 file, 418 trang
- [ ] 329. **IDI** — Công ty Cổ phần Đầu tư và Phát triển Đa Quốc Gia (IDI) (HOSE) · 1.046 tỷ · 16 file, 518 trang
- [ ] 330. **TIS** — Công ty Cổ phần Gang thép Thái Nguyên (UPCOM) · 1.046 tỷ · 16 file, 734 trang

## Đợt 34 (hạng 331–335, 2.010 trang)

```
/bctc-pdf-to-md TNH FOC TIX BCA G36
```

- [ ] 331. **TNH** — CÔNG TY CỔ PHẦN TẬP ĐOÀN BỆNH VIỆN TNH (HOSE) · 1.041 tỷ · 16 file, 547 trang
- [ ] 332. **FOC** — Công ty cổ phần Dịch vụ Trực tuyến FPT (UPCOM) · 1.036 tỷ · 8 file, 73 trang
- [ ] 333. **TIX** — Công ty Cổ phần Sản xuất Kinh doanh Xuất nhập khẩu Dịch vụ và Đầu tư Tân Bình (HOSE) · 1.029 tỷ · 10 file, 374 trang
- [ ] 334. **BCA** — Công ty cổ phần B.C.H (UPCOM) · 1.014 tỷ · 16 file, 509 trang
- [ ] 335. **G36** — Tổng công ty 36 - CTCP (UPCOM) · 1.001 tỷ · 16 file, 507 trang

## File lỗi cần xử lý trước khi OCR

- [ ] `bctc/AAN/AAN_Q1-2025_R.pdf`: PDF hỏng hoặc rỗng (43 byte)
- [ ] `bctc/APF/APF_Q1-2026_R.pdf`: thực ra là file ZIP đặt đuôi .pdf
- [ ] `bctc/BCF/BCF_Q2-2025_R.pdf`: thực ra là file ZIP đặt đuôi .pdf
- [ ] `bctc/BMS/BMS_Q2-2026_R.pdf`: thực ra là file ZIP đặt đuôi .pdf
- [ ] `bctc/LLM/LLM_Q2-2026_R.pdf`: thực ra là file ZIP đặt đuôi .pdf
- [ ] `bctc/MSB/MSB_CN-2025_R.pdf`: PDF hỏng hoặc rỗng (1.024 byte)
- [ ] `bctc/MSB/MSB_Q1-2025_HN.pdf`: PDF hỏng hoặc rỗng (1.024 byte)
- [ ] `bctc/MSB/MSB_Q2-2025_HN.pdf`: PDF hỏng hoặc rỗng (1.024 byte)
- [ ] `bctc/MSB/MSB_Q2-2026_R.pdf`: PDF hỏng hoặc rỗng (1.024 byte)
- [ ] `bctc/MSB/MSB_Q4-2025_HN.pdf`: PDF hỏng hoặc rỗng (1.024 byte)
- [ ] `bctc/PGI/PGI_Q2-2025_R.pdf`: thực ra là file ZIP đặt đuôi .pdf
- [ ] `bctc/PPH/PPH_Q1-2025_R.pdf`: thực ra là file ZIP đặt đuôi .pdf
- [ ] `bctc/PPH/PPH_Q1-2025_HN.pdf`: thực ra là file ZIP đặt đuôi .pdf
- [ ] `bctc/PPH/PPH_Q2-2025_R.pdf`: thực ra là file ZIP đặt đuôi .pdf
- [ ] `bctc/PPH/PPH_Q2-2025_HN.pdf`: thực ra là file ZIP đặt đuôi .pdf
- [ ] `bctc/SGP/SGP_Q3-2025_R.pdf`: thực ra là file ZIP đặt đuôi .pdf
- [ ] `bctc/SJG/SJG_Q2-2025_R.pdf`: thực ra là file ZIP đặt đuôi .pdf
- [ ] `bctc/VBB/VBB_Q1-2025_HN.pdf`: thực ra là file ZIP đặt đuôi .pdf
- [ ] `bctc/VBB/VBB_Q3-2025_R.pdf`: thực ra là file ZIP đặt đuôi .pdf
- [ ] `bctc/VBB/VBB_Q3-2025_HN.pdf`: thực ra là file ZIP đặt đuôi .pdf
- [ ] `bctc/VLC/VLC_Q4-2025_HN.pdf`: thực ra là file ZIP đặt đuôi .pdf
- [ ] `bctc/VLC/VLC_Q2-2025_R.pdf`: thực ra là file ZIP đặt đuôi .pdf
- [ ] `bctc/VLC/VLC_Q3-2025_HN.pdf`: thực ra là file ZIP đặt đuôi .pdf
- [ ] `bctc/VSF/VSF_Q1-2025_HN.pdf`: thực ra là file ZIP đặt đuôi .pdf
