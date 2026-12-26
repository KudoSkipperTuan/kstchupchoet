/* Lời nhắc gắn trên tranh ở trang Tạo dáng (img/dang-<id>.jpg).
   h: [vị trí ngang %, vị trí dọc %, bộ phận, cần làm gì, thấy sai thì sửa thế nào] */
(function () {
  'use strict';
  window.CUES = {
    aodai: { t: 'Sáng sớm ở hồ sen, cô dừng lại ngửi một bông vừa hái.', h: [
      [34, 9, 'Mặt và mắt', 'Mặt quay về bông hoa, cằm song song mặt nước, mắt khép hờ nhìn xuống hoa.', 'Hoa che mũi miệng thì hạ hoa xuống một đốt ngón tay.'],
      [27, 24, 'Tay cầm hoa', 'Cầm cuống bằng ba đầu ngón, cổ tay cong nhẹ, khuỷu tay cách người một nắm tay.', 'Tay gồng thì cho vẩy tay hai cái rồi cầm lại.'],
      [30, 38, 'Eo và lưng', 'Xoay người 45 độ so với máy, kéo đỉnh đầu lên cao, thở ra rồi mới chụp.', 'Áo nhăn ở eo thì vuốt vạt áo xuống và đẩy nhẹ hông ra sau.'],
      [62, 53, 'Tay giữ tà', 'Nhón mép tà bằng hai đầu ngón, để tà xoè thành một đường chéo.', 'Tà bị túm lại thì thả ra, chỉ giữ đúng mép vải.'],
      [26, 95, 'Bàn chân', 'Dồn trọng tâm vào chân sau, mũi chân trước chỉ chếch ra ngoài.', 'Hai chân song song thì lùi chân sau nửa bàn chân.']] },
    aodainam: { t: 'Sáng mồng Một, anh bước qua cửa đón khách đầu năm.', h: [
      [63, 10, 'Ánh mắt', 'Nhìn người đang đứng cạnh máy và cười như đang chào.', 'Cười cứng thì nhờ người nhà gọi tên anh từ ngoài cổng.'],
      [33, 22, 'Vai', 'Kéo vai ra sau rồi thả xuống, ngực mở vừa phải.', 'Vai nhô lên tai thì cho hít sâu, thở ra hết rồi chụp.'],
      [47, 40, 'Tay cầm quạt', 'Quạt khép, cầm ngang bụng, bốn ngón ôm thân quạt.', 'Quạt chĩa thẳng vào máy thì xoay cổ tay cho quạt nằm chéo.'],
      [33, 53, 'Tay buông', 'Để tay rơi tự nhiên, các ngón hơi cong, cách thân một gang.', 'Tay dính sát người thì cho bước thêm một bước, tay sẽ tự vung.'],
      [39, 91, 'Bước chân', 'Bước ngắn, gót chạm trước. Bấm máy lúc chân trước vừa đặt xuống.', 'Tà che mất chân thì bước dài thêm nửa bàn chân.']] },
    baba: { t: 'Gió sông thổi mạnh, cô vừa giữ nón vừa vẫy chiếc xuồng đang về.', h: [
      [22, 11, 'Tay cầm nón', 'Cầm mép nón và đưa cao hơn trán, khuỷu tay mở sang bên.', 'Nón đổ bóng lên mặt thì đưa nón lùi ra sau hoặc hắt sáng trắng từ dưới.'],
      [63, 18, 'Mặt', 'Quay về phía gió để tóc bay ra sau. Mắt nhìn xa ngoài khung hình.', 'Tóc phủ mặt thì xoay cả người thêm 30 độ về hướng gió.'],
      [80, 35, 'Khăn rằn', 'Vắt khăn một vòng, một tay giữ gần cổ, đuôi khăn thả cho gió đưa.', 'Khăn rũ xuống thì hất đuôi khăn đúng lúc bấm máy.'],
      [30, 50, 'Hông', 'Đẩy hông về phía chân trụ, vai nghiêng ngược lại.', 'Người thẳng đơ thì cho chùng một bên gối.'],
      [41, 94, 'Bàn chân', 'Hai chân mở, một mũi chân hướng về phía đang nhìn.', 'Đứng sát mép cầu thì lùi vào trong một bước cho an toàn.']] },
    tuthan: { t: 'Trước giờ hát ở hội Lim, liền chị đứng đợi bạn ngoài sân đình.', h: [
      [61, 16, 'Mắt và cằm', 'Mặt xoay chếch, mắt liếc về máy, khoé môi hơi nhếch.', 'Mắt lộ nhiều lòng trắng thì xoay mặt về máy thêm một chút.'],
      [30, 28, 'Tay cầm quạt', 'Quạt để ngang vai, thấp hơn cằm. Ngón út thả lỏng.', 'Quạt chạm mặt thì đưa ra xa một gang tay.'],
      [34, 57, 'Dải lưng', 'Thả các dải lưng ở mặt trước, dài ngắn lệch nhau.', 'Các dải dính vào nhau thì gỡ từng dải trước mỗi lần bấm máy.'],
      [74, 62, 'Nón quai thao', 'Cầm mép nón, để thấp bên hông, mặt nón hướng về máy.', 'Nón che mất eo thì đưa ra ngoài nửa gang tay.'],
      [34, 95, 'Bàn chân', 'Một chân sau một chân trước, gối trước chùng nhẹ dưới váy.', 'Váy thành khối vuông thì đưa mũi chân trước ra xa hơn.']] },
    cophuc: { t: 'Trong hành lang điện, nàng dừng bước nghe tiếng nhạc từ sân chầu.', h: [
      [34, 9, 'Khăn vành', 'Khăn đội cân, mép khăn ngang trên trán, không ngả ra sau.', 'Khăn lệch thì chỉnh ngay từ khung đầu, vì sửa hậu kỳ rất lâu.'],
      [64, 15, 'Mặt và mắt', 'Cằm ngang, mắt nhìn xa, miệng khép tự nhiên.', 'Mặt căng thì cho nhắm mắt ba giây rồi mở ra.'],
      [68, 29, 'Cổ áo', 'Vai cân và hạ thấp, để mảng thêu chữ nhật nằm phẳng trước ngực.', 'Cổ áo hở lệch thì ghim bên trong, không kéo tay áo.'],
      [34, 49, 'Tay và ống tay', 'Hai bàn tay chồng nhau ngang bụng, ống tay rủ cân hai bên.', 'Ống tay gập nếp thì mở hai tay ra, đếm ba rồi khép lại.'],
      [70, 86, 'Tà áo', 'Đứng yên và khép chân, tà rủ thẳng.', 'Tà xoắn thì nhờ người vuốt từ gối trở xuống.']] },
    mong: { t: 'Trên đường về bản sau phiên chợ, cô xoay một vòng cho váy xoè.', h: [
      [63, 15, 'Mặt', 'Nhìn theo một điểm cố định, mặt quay sau cùng khi người xoay.', 'Bị chóng mặt hay nhoè mặt thì chỉ xoay nửa vòng rồi dừng.'],
      [12, 43, 'Hai tay', 'Mở tay thấp hơn vai, cổ tay mềm, ngón tay duỗi tự nhiên.', 'Tay giơ cao như dang cánh thì hạ xuống ngang hông.'],
      [89, 58, 'Tà váy', 'Bấm máy khi váy lên cao nhất, thường là cuối vòng xoay.', 'Váy chưa xoè thì tăng nhịp xoay, đừng nhấc tay cao hơn.'],
      [42, 91, 'Chân trụ', 'Xoay trên nửa bàn chân trước, chân kia nhấc nhẹ ra sau.', 'Đất trơn hoặc nhiều đá thì đổi chỗ, đừng xoay cố.'],
      [30, 48, 'Trang phục', 'Hỏi người trong bản về cách mặc và thứ tự các lớp.', 'Thiếu xà cạp hoặc thắt lưng thì nhờ người cho thuê chỉnh lại.']] },
    cuoi: { t: 'Nghe chú rể gọi, cô dâu ngoái lại giữa rừng thông.', h: [
      [67, 18, 'Mặt ngoái lại', 'Xoay vai trước, cổ theo sau, cằm hướng về vai.', 'Cổ có nếp gấp thì xoay cả vai về phía máy thêm một chút.'],
      [16, 29, 'Voan', 'Trợ lý hất voan từ dưới lên rồi bước ra khỏi khung.', 'Voan che mặt thì đổi bên cho gió thổi từ phía trước.'],
      [42, 33, 'Lưng', 'Khép nhẹ hai bả vai, lưng dài, để lộ phần ren.', 'Lưng cong thì tưởng tượng có sợi dây kéo đỉnh đầu lên.'],
      [33, 52, 'Tay nâng váy', 'Nhón lớp vải ngoài cùng, nâng ngang đùi.', 'Váy bị vò thì chỉ cầm một lớp, bỏ các lớp lót xuống.'],
      [83, 55, 'Bó hoa', 'Tay thả dài theo thân, hoa ở ngoài hông, hướng về máy.', 'Hoa che eo thì hạ thấp tay thêm một gang.'],
      [6, 87, 'Đuôi váy', 'Trải đuôi váy về phía máy thành hình quạt.', 'Đuôi váy gấp nếp thì hất nhẹ cho không khí lùa vào.']] },
    vest: { t: 'Vừa rời thang máy, anh chỉnh cà vạt trước cuộc họp đầu tiên.', h: [
      [60, 12, 'Ánh mắt', 'Nhìn qua cửa kính như đang tìm người hẹn, cằm hơi đưa ra trước.', 'Có nọng cằm thì đưa trán về phía máy rồi hạ cằm nhẹ.'],
      [39, 22, 'Tay chỉnh cà vạt', 'Hai ngón chạm nút cà vạt, khuỷu tay hạ sát thân.', 'Bàn tay che cổ áo thì hạ xuống ngay dưới nút cà vạt.'],
      [52, 39, 'Nút áo', 'Cài nút trên, để mở nút dưới. Vạt áo thẳng.', 'Áo kéo thành hình chữ X ở nút cài thì cần cỡ rộng hơn.'],
      [63, 46, 'Tay túi quần', 'Đút tay vừa phải, để lộ cổ tay áo sơ mi.', 'Vạt áo bị vén quá cao thì rút tay ra một nửa.'],
      [38, 91, 'Bước chân', 'Đi theo một đường thẳng, bước dài vừa phải.', 'Chân bắt chéo quá nhiều thì đi trên hai đường song song sát nhau.']] },
    maxi: { t: 'Biển vừa hửng sáng, cô đi dọc mép nước xem thuyền thúng về.', h: [
      [60, 14, 'Mặt', 'Hướng mặt về phía gió, nhìn ra xa và cười thành tiếng.', 'Mắt nheo vì nắng thì xoay lưng về mặt trời.'],
      [21, 19, 'Tay giữ mũ', 'Chạm nhẹ vành mũ bằng đầu ngón, khuỷu tay hướng xuống chéo.', 'Vành mũ che mắt thì đẩy mũ lùi ra sau hai ngón tay.'],
      [28, 36, 'Eo', 'Xoay hông chếch khỏi máy, vai quay ngược lại một chút.', 'Váy phồng che eo thì giữ váy ở phía xa máy.'],
      [76, 61, 'Tà váy', 'Nắm một góc váy rồi thả lỏng cho gió căng phần còn lại.', 'Gió yếu thì đi nhanh hơn hoặc hất váy mỗi hai bước.'],
      [28, 91, 'Bàn chân', 'Đi chân trần ở mép nước, mũi chân chạm cát trước.', 'Bước nặng nề thì cho đi chậm lại trên nền cát ướt.']] },
    duongpho: { t: 'Mưa vừa tạnh, cậu tựa tường đợi bạn với ly cà phê còn nóng.', h: [
      [50, 14, 'Ánh mắt', 'Ngước lên theo nguồn sáng, cằm nâng vừa đủ thấy đường hàm.', 'Thấy lỗ mũi quá rõ thì hạ cằm hoặc nâng máy ngang mắt.'],
      [17, 28, 'Lưng tựa', 'Chỉ vai và lưng trên chạm tường, hông cách tường một bàn tay.', 'Cả người dán vào tường thì bước chân trụ ra xa thêm.'],
      [45, 34, 'Tay cầm ly', 'Ly ngang ngực, ngón tay ôm nhẹ, khuỷu tay thả.', 'Ly che chữ hoặc hoạ tiết áo thì hạ xuống ngang bụng.'],
      [54, 48, 'Tay túi quần', 'Đút tay hờ, vai bên đó thấp hơn bên kia.', 'Vai nhô lên thì rút tay ra, chỉ để ngón cái trong túi.'],
      [27, 70, 'Chân co', 'Đế giày đạp vào tường, gối hướng chếch về máy.', 'Gối chĩa thẳng vào ống kính trông rất ngắn, xoay sang bên 30 độ.'],
      [53, 91, 'Chân trụ', 'Chân duỗi gần thẳng, mũi giày hướng về máy.', 'Đường ướt thì thử độ trơn trước khi tựa.']] },
    thethao: { t: 'Vòng hồ cuối cùng của buổi sáng, cô vẫn giữ đều nhịp thở.', h: [
      [57, 19, 'Đầu và mắt', 'Nhìn trước chừng 10 mét, cằm ngang, hàm thả lỏng.', 'Mặt gồng thì cho chạy chậm và thở ra bằng miệng.'],
      [55, 36, 'Tay trước', 'Khuỷu gập khoảng 90 độ, tay đánh dọc thân.', 'Tay vắt ngang ngực thì nhắc kéo khuỷu ra sau.'],
      [21, 47, 'Tay sau', 'Khuỷu tay ra sau hông, bàn tay nắm hờ.', 'Vai xoay nhiều thì thu nhỏ biên độ tay.'],
      [51, 66, 'Gối', 'Gối trước nâng vừa phải, hướng thẳng về phía chạy.', 'Dáng chạy bẹp thì chụp lúc chân sau vừa rời đất.'],
      [42, 92, 'Tiếp đất', 'Bàn chân đặt gần dưới người, không với quá xa.', 'Cho chạy qua lại năm lượt, chụp liên tiếp rồi chọn khung đẹp.']] },
    kyyeu: { t: 'Tiếng đếm ba vừa dứt, chiếc mũ bay lên giữa sân trường.', h: [
      [54, 7, 'Mũ', 'Tung thẳng đứng, mũ xoay nhẹ. Bấm máy khi mũ lên tới đỉnh.', 'Mũ ra khỏi khung thì lùi máy và chừa trống một phần ba phía trên.'],
      [34, 20, 'Tay tung', 'Tay duỗi hết và mở bàn tay sau khi thả mũ.', 'Tay che mặt thì tung bằng tay ở phía xa máy.'],
      [69, 34, 'Mặt', 'Ngước theo mũ, cười to, để thấy cả hai mắt.', 'Chỉ thấy cằm thì đặt máy cao ngang ngực, đừng quá thấp.'],
      [61, 44, 'Tay cầm bằng', 'Ôm cuộn bằng trước ngực, nơ quay về máy.', 'Bằng lẫn vào áo thì đưa ra trước một chút.'],
      [74, 77, 'Áo thụng', 'Mở vạt trước cho thấy áo trong, vai áo cân.', 'Áo tuột về sau thì ghim bên trong ở hai vai.'],
      [45, 95, 'Bàn chân', 'Một chân trước một chân sau, đứng trên nửa bàn chân trước.', 'Đi giày cao thì chỉ kiễng nhẹ, không nhảy.']] }
  };
  /* Lỗi hay gặp với mọi trang phục: [thấy gì, sửa thế nào, câu nói với người mẫu] */
  window.POSEFIX = [
    ['Người đứng đơ', 'Dồn trọng tâm vào một chân, chùng gối bên kia', 'Bạn đứng nghỉ một chân như đang đợi xe nhé'],
    ['Tay thừa, không biết để đâu', 'Cho tay một việc: cầm, chạm, giữ, chỉnh', 'Bạn chỉnh lại cổ tay áo giúp mình'],
    ['Bàn tay to, thô', 'Xoay cạnh bàn tay về máy, ngón tay hơi cong', 'Thả lỏng tay như đang cầm một chiếc lông'],
    ['Cằm gập, có nọng', 'Đưa trán về phía máy rồi hạ cằm nhẹ', 'Rướn trán về phía mình một chút'],
    ['Bắp tay to ra', 'Tách khuỷu tay khỏi thân một nắm tay', 'Mở nách ra một chút giúp mình'],
    ['Vai nhô, cổ ngắn', 'Hít vào, thở ra hết rồi chụp ngay', 'Hít sâu, thở ra, giữ nguyên vậy'],
    ['Mắt không có hồn', 'Cho một điểm nhìn cụ thể hoặc cho nhắm mắt rồi mở', 'Nhắm mắt, đếm ba, mở ra nhìn mình'],
    ['Cười gượng', 'Chụp lúc vừa cười xong, không chụp lúc bắt đầu cười', 'Kể mình nghe món bạn thích ăn nhất'],
    ['Chân ngắn', 'Hạ máy ngang hông, đưa mũi chân về phía máy', 'Đưa một chân ra trước nửa bước']
  ];
})();
