/* Bài học — module 0: Bắt đầu (đề thi, nền tảng kiến trúc). */
(window.CLF.course = window.CLF.course || []).push(
// ───────────────────────── 0-1 ─────────────────────────
  {
    id: "0-1",
    module: 0,
    title: "Đề thi SAA-C03 và cách đọc câu hỏi tình huống",
    mins: 20,
    goals: [
      "Nắm cấu trúc đề SAA-C03: số câu, thời gian, thang điểm, cách chấm và bốn domain",
      "Hiểu câu hỏi SAA khác CLF ở đâu: mọi đáp án đều \"chạy được\", chỉ một đáp án khớp đủ yêu cầu",
      "Dùng được quy trình 4 bước để đọc một câu tình huống và loại đáp án nhiễu",
      "Nhận ra các từ khóa yêu cầu hay gặp (MOST cost-effective, LEAST operational overhead…) và hướng đáp án của chúng",
      "Biết cách dùng trang web này: bài học → luyện tập → thi thử"
    ],
    html: `
<h3>Từ CLF-C02 lên SAA-C03: đổi cách nghĩ</h3>
<p>Ở kỳ thi <b>AWS Certified Cloud Practitioner (CLF-C02)</b>, câu hỏi thường là "dịch vụ nào làm việc X?". Biết tên dịch vụ và công dụng là đủ. Ở <b>AWS Certified Solutions Architect – Associate (SAA-C03)</b>, đề cho bạn một <b>tình huống</b> (scenario): một công ty, một hệ thống đang chạy, vài yêu cầu và vài ràng buộc. Cả bốn đáp án thường đều là dịch vụ AWS có thật và đều "chạy được". Việc của bạn là chọn đáp án <b>khớp đủ mọi yêu cầu</b> với ít đánh đổi nhất.</p>
<p>Nói cách khác, SAA không hỏi "bạn có biết dịch vụ này không" mà hỏi "bạn có <b>thiết kế</b> được không". Vì vậy học SAA là học <b>so sánh và đánh đổi</b>: rẻ hơn nhưng chậm hơn, bền hơn nhưng đắt hơn, ít việc vận hành hơn nhưng kém linh hoạt hơn.</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>CLF giống bài thi <b>nhận mặt nguyên liệu</b>: đây là bột, đây là bơ, đây là men. SAA giống bài thi của <b>bếp trưởng</b>: khách muốn bánh cho 200 người, giao trước 7 giờ sáng, ngân sách có hạn, không ai trong bếp biết làm bánh kem lạnh. Có nhiều công thức làm được bánh, nhưng chỉ một công thức thỏa hết các điều kiện đó.</p>
</div>

<h3>Cấu trúc đề thi</h3>
<p>Các con số dưới đây lấy từ Exam Guide chính thức và trang chứng chỉ của AWS. AWS có thể cập nhật, nên trước khi đăng ký thi bạn hãy xem lại trang chính thức một lần.</p>
<table>
<tr><th>Hạng mục</th><th>SAA-C03</th></tr>
<tr><td>Số câu</td><td><b>65 câu</b>: 50 câu tính điểm + 15 câu không tính điểm (unscored, AWS dùng để thử nghiệm câu mới; bạn không biết câu nào)</td></tr>
<tr><td>Thời gian</td><td><b>130 phút</b></td></tr>
<tr><td>Loại câu hỏi</td><td><b>Multiple choice</b>: 1 đáp án đúng + 3 đáp án nhiễu. <b>Multiple response</b>: từ 2 đáp án đúng trở lên trong 5 lựa chọn trở lên</td></tr>
<tr><td>Thang điểm</td><td>Scaled score <b>100–1.000</b>, điểm đạt tối thiểu <b>720</b></td></tr>
<tr><td>Cách chấm</td><td><b>Compensatory scoring</b> (chấm bù trừ): không cần đạt ở từng domain, chỉ cần tổng điểm đạt</td></tr>
<tr><td>Câu bỏ trống</td><td>Tính là sai; <b>không bị trừ điểm khi đoán</b></td></tr>
<tr><td>Hình thức thi</td><td>Tại trung tâm Pearson VUE hoặc thi online có giám thị</td></tr>
<tr><td>Hiệu lực</td><td><b>3 năm</b></td></tr>
</table>
<p>Hai hệ quả thực tế: (1) vì đoán sai không bị trừ điểm, <b>không bao giờ để trống</b> câu nào; (2) vì chấm bù trừ, bạn có thể yếu một domain mà vẫn đậu, miễn là các domain khác kéo lại. Tuy vậy đừng bỏ hẳn domain nào: domain nhỏ nhất vẫn chiếm một phần năm số câu tính điểm.</p>
<p><b>Ứng viên mục tiêu:</b> theo Exam Guide, người thi nên có ít nhất <b>1 năm</b> kinh nghiệm thực tế thiết kế giải pháp cloud dùng dịch vụ AWS. Đây là khuyến nghị, không phải điều kiện bắt buộc. Nếu bạn chưa có kinh nghiệm đó, các lab ở module 5 và việc tự vẽ kiến trúc cho từng bài học sẽ bù lại một phần.</p>

<h3>Bốn domain và tỉ trọng</h3>
<table>
<tr><th>Domain</th><th>Tỉ trọng</th><th>Câu hỏi xoay quanh</th><th>Module trên trang này</th></tr>
<tr><td>1. Design Secure Architectures</td><td><b>30%</b></td><td>IAM, phân quyền nhiều tài khoản, bảo mật mạng VPC, mã hóa, bảo vệ dữ liệu</td><td>Module 1</td></tr>
<tr><td>2. Design Resilient Architectures</td><td><b>26%</b></td><td>Loose coupling, queue, serverless, Multi-AZ, DR, tự phục hồi</td><td>Module 2</td></tr>
<tr><td>3. Design High-Performing Architectures</td><td><b>24%</b></td><td>Chọn storage, compute, database, mạng, phân tích dữ liệu cho hiệu năng</td><td>Module 3</td></tr>
<tr><td>4. Design Cost-Optimized Architectures</td><td><b>20%</b></td><td>Storage class, mô hình mua compute, database tiết kiệm, chi phí mạng</td><td>Module 4</td></tr>
</table>
<p>Bốn domain tương ứng với bốn trong sáu trụ cột của AWS Well-Architected Framework (bài 0-2): Security, Reliability, Performance Efficiency và Cost Optimization. Đây không phải ngẫu nhiên: đề thi kiểm tra xem bạn có thiết kế theo các trụ cột đó không.</p>

<h3>Giải phẫu một câu hỏi tình huống</h3>
<p>Hầu hết câu SAA có bốn phần. Tập nhận ra từng phần giúp bạn đọc nhanh hơn nhiều.</p>
<table>
<tr><th>Phần</th><th>Ví dụ</th><th>Việc của bạn</th></tr>
<tr><td><b>Bối cảnh</b></td><td>"Một công ty chạy ứng dụng web trên EC2 sau một Application Load Balancer…"</td><td>Đọc lướt, ghi nhận hệ thống hiện có</td></tr>
<tr><td><b>Vấn đề / mục tiêu</b></td><td>"…người dùng ở châu Âu phàn nàn tải ảnh chậm."</td><td>Xác định cần giải quyết điều gì</td></tr>
<tr><td><b>Ràng buộc</b></td><td>"Dữ liệu phải mã hóa. Đội vận hành chỉ có 2 người."</td><td>Gạch chân: đây là thứ loại đáp án</td></tr>
<tr><td><b>Câu hỏi + từ khóa quyết định</b></td><td>"Giải pháp nào đáp ứng yêu cầu với <b>LEAST operational overhead</b>?"</td><td>Đây là tiêu chí chọn giữa các đáp án còn lại</td></tr>
</table>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>BánhNgon giờ là nền tảng đặt bánh online toàn quốc, và Minh là solutions architect. Sếp nhắn: "Ảnh sản phẩm tải chậm với khách ở Đà Nẵng và Cần Thơ. Sửa giúp, đừng thuê thêm người vận hành, và đừng đổi code nhiều." Trong một câu nhắn đó đã có đủ: vấn đề (độ trễ theo địa lý), ràng buộc 1 (ít việc vận hành), ràng buộc 2 (ít thay đổi ứng dụng). Minh có thể dựng thêm máy chủ ở nhiều nơi, nhưng cách đó vi phạm cả hai ràng buộc. Đặt một CDN (Amazon CloudFront) trước kho ảnh thì giải quyết vấn đề mà không vi phạm ràng buộc nào. Đề SAA chính là 65 tin nhắn kiểu này.</p>
</div>

<h3>Quy trình 4 bước cho mỗi câu</h3>
<div class="flow"><span>1. Đọc câu hỏi cuối trước</span><span>2. Gạch chân yêu cầu và ràng buộc</span><span>3. Loại đáp án vi phạm một yêu cầu</span><span>4. So các đáp án còn lại theo từ khóa quyết định</span></div>
<ol>
<li><b>Đọc câu cuối trước.</b> Câu cuối cho biết tiêu chí: rẻ nhất, ít vận hành nhất, sẵn sàng cao nhất… Biết tiêu chí rồi mới đọc bối cảnh thì bạn biết chi tiết nào quan trọng.</li>
<li><b>Gạch chân yêu cầu và ràng buộc.</b> Con số (RPO 15 phút, lưu 7 năm, 500 TB), tính từ (near real-time, unpredictable, stateless), và các cụm "must", "cannot", "without". Mỗi chi tiết thường tồn tại để loại đúng một đáp án.</li>
<li><b>Loại trước, chọn sau.</b> Với mỗi đáp án, hỏi: "nó vi phạm yêu cầu nào?". Đáp án nhiễu của SAA thường là giải pháp hợp lý nhưng trượt <b>đúng một</b> yêu cầu: sai mức độ bền, sai thời gian truy xuất, cần sửa code, hoặc phải tự vận hành.</li>
<li><b>So theo từ khóa quyết định.</b> Nếu còn hai đáp án đều đáp ứng yêu cầu kỹ thuật, từ khóa ở câu cuối (rẻ nhất, ít vận hành nhất) sẽ phân định.</li>
</ol>

<h3>Từ khóa yêu cầu và hướng đáp án</h3>
<table>
<tr><th>Từ khóa trong đề</th><th>Nghĩa</th><th>Hướng đáp án thường gặp</th></tr>
<tr><td>MOST cost-effective</td><td>Rẻ nhất mà <b>vẫn đủ</b> yêu cầu</td><td>Storage class / purchasing option vừa khít nhu cầu; không chọn thứ rẻ nhưng thiếu yêu cầu</td></tr>
<tr><td>LEAST operational overhead</td><td>Ít việc vận hành nhất</td><td>Managed / serverless service, tính năng có sẵn thay vì tự viết script hay tự dựng trên EC2</td></tr>
<tr><td>highly available / fault tolerant</td><td>Chịu được hỏng một thành phần</td><td>Multi-AZ, Auto Scaling group trải nhiều AZ, load balancer</td></tr>
<tr><td>minimal changes to the application</td><td>Gần như không sửa code</td><td>Giải pháp ở tầng hạ tầng (CDN, read replica, proxy, lift-and-shift) thay vì viết lại</td></tr>
<tr><td>decouple / loosely coupled</td><td>Tách các thành phần</td><td>Amazon SQS, Amazon SNS, Amazon EventBridge</td></tr>
<tr><td>near real-time / real-time</td><td>Xử lý gần như tức thời</td><td>Streaming thay vì batch chạy theo lịch</td></tr>
<tr><td>unpredictable / spiky workload</td><td>Tải không đoán trước</td><td>Auto scaling, serverless, on-demand capacity</td></tr>
<tr><td>steady-state / predictable</td><td>Tải ổn định, chạy lâu dài</td><td>Cam kết dài hạn (Savings Plans, Reserved Instances)</td></tr>
<tr><td>can tolerate interruption</td><td>Chịu được gián đoạn</td><td>Spot Instances</td></tr>
<tr><td>disaster recovery, RPO / RTO</td><td>Mất tối đa bao nhiêu dữ liệu / ngừng tối đa bao lâu</td><td>Chọn chiến lược DR vừa đủ với con số đề cho</td></tr>
</table>
<p>Mỗi module sau sẽ có thêm bảng từ khóa riêng cho domain đó. Tab <b>Thuật ngữ</b> gom tất cả lại để bạn tra nhanh.</p>

<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul>
<li><b>Chọn đáp án "xịn nhất".</b> Đề hỏi rẻ nhất, bạn chọn kiến trúc đa Region đắt đỏ vì nó nghe an toàn. Đáp án đúng là đáp án <b>vừa đủ</b>, không phải đáp án mạnh nhất.</li>
<li><b>Bỏ sót một chữ.</b> "Within the same Region", "without managing servers", "existing on-premises Active Directory": một cụm ngắn có thể đảo đáp án.</li>
<li><b>Đáp án tự chế.</b> "Viết một script chạy cron trên EC2 để…" gần như luôn thua một tính năng có sẵn khi đề hỏi LEAST operational overhead.</li>
<li><b>Đáp án đúng kỹ thuật nhưng lạc đề.</b> Nó giải quyết một vấn đề khác với vấn đề đề nêu. Quay lại câu cuối để kiểm tra.</li>
<li><b>Câu multiple response.</b> Đề ghi rõ "Choose TWO" hoặc "Choose THREE". Phải chọn đủ và đúng số lượng.</li>
</ul>
</div>

<h3>Quản lý thời gian và đánh dấu câu</h3>
<p>130 phút cho 65 câu, tức trung bình <b>2 phút mỗi câu</b>. Câu tình huống dài nên thời gian trôi nhanh hơn bạn tưởng. Một cách phân bổ hay dùng:</p>
<ul>
<li><b>Lượt 1:</b> đi hết đề. Câu nào chắc thì trả lời ngay. Câu nào quá 2 phút vẫn phân vân thì <b>chọn tạm một đáp án</b>, đánh dấu (flag) để xem lại, rồi đi tiếp.</li>
<li><b>Lượt 2:</b> quay lại các câu đã đánh dấu. Lúc này bạn đã bớt áp lực và đôi khi một câu khác trong đề gợi lại kiến thức cho câu này.</li>
<li><b>Phút cuối:</b> kiểm tra không còn câu trống. Chỉ đổi đáp án khi bạn tìm ra lý do cụ thể (đọc sót một ràng buộc), đừng đổi vì cảm giác.</li>
</ul>
<p>Có 15 câu không tính điểm trộn lẫn trong đề. Gặp một câu lạ hoắc về dịch vụ bạn chưa từng nghe, hãy loại trừ, chọn, rồi đi tiếp. Đừng để một câu như thế lấy mất 6 phút.</p>

<h3>Cách dùng trang web này</h3>
<div class="flow"><span>Bài học (module 0 → 4)</span><span>Luyện tập theo bài và theo domain</span><span>Ôn lại câu sai (SRS)</span><span>Thi thử 65 câu / 130 phút</span></div>
<ul>
<li><b>Bài học:</b> module 0 (ba bài mở đầu này) rồi module 1–4 theo bốn domain. Mỗi bài có các hộp "Hiểu đơn giản", ví dụ BánhNgon, "Bẫy hay gặp" và "Đề thi hay hỏi".</li>
<li><b>Luyện tập:</b> sau mỗi bài, làm các câu gắn với bài đó. Đọc phần giải thích của <b>cả bốn đáp án</b>, kể cả khi bạn làm đúng: lý do đáp án nhiễu sai chính là thứ đề thi kiểm tra.</li>
<li><b>Thi thử:</b> dùng kho câu riêng, không trùng câu luyện tập. Làm đủ thời gian, không tra cứu. Sau đó xem điểm theo domain để biết quay lại module nào.</li>
<li><b>Tóm tắt nhanh, Dịch vụ, Thuật ngữ:</b> dùng để ôn trong tuần cuối.</li>
<li><b>Module 5 (lab):</b> tùy chọn. Đề thi không bắt bạn bấm Console, nhưng tự tay làm một lần giúp nhớ rất lâu.</li>
</ul>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b>
<ul>
<li>Đề SAA không hỏi về chính kỳ thi. Phần này là "luật chơi" bạn cần thuộc: <b>65 câu, 130 phút, 720/1.000, không trừ điểm khi đoán</b>.</li>
<li>"MOST cost-effective" → đáp án rẻ nhất <b>trong số các đáp án đủ yêu cầu</b>.</li>
<li>"LEAST operational overhead" → managed service, serverless, tính năng có sẵn.</li>
<li>"Minimal changes" / "without modifying the application" → loại mọi đáp án đòi viết lại code.</li>
<li>Hai đáp án giống nhau gần hết, chỉ khác một chi tiết → chi tiết đó chính là điều đề muốn kiểm tra.</li>
</ul>
</div>
`,
    summary: [
      "SAA-C03: 65 câu (50 tính điểm + 15 không tính điểm), 130 phút, thang 100–1.000, đạt từ 720.",
      "Chấm bù trừ (compensatory): không cần đạt từng domain; câu bỏ trống tính sai và đoán không bị trừ điểm, nên không để trống câu nào.",
      "Bốn domain: Secure 30%, Resilient 26%, High-Performing 24%, Cost-Optimized 20%.",
      "Câu SAA là tình huống: mọi đáp án đều chạy được, đáp án đúng là đáp án khớp đủ yêu cầu và ràng buộc.",
      "Quy trình: đọc câu cuối trước → gạch chân yêu cầu → loại đáp án vi phạm một yêu cầu → so theo từ khóa quyết định.",
      "Trung bình 2 phút mỗi câu: chọn tạm, đánh dấu, đi tiếp; quay lại ở lượt 2.",
      "Lộ trình trên trang: bài học → luyện tập (đọc lý do của cả bốn đáp án) → thi thử đủ thời gian."
    ],
    terms: [
      ["Scenario question", "Câu hỏi tình huống: có bối cảnh, yêu cầu, ràng buộc và một tiêu chí chọn"],
      ["Distractor", "Đáp án nhiễu: nghe hợp lý nhưng vi phạm ít nhất một yêu cầu của đề"],
      ["Multiple response", "Câu chọn nhiều đáp án (đề ghi Choose TWO / Choose THREE)"],
      ["Scaled score", "Điểm quy đổi trên thang 100–1.000 để các đề khó dễ khác nhau vẫn so được"],
      ["Compensatory scoring", "Chấm bù trừ: tổng điểm quyết định, không yêu cầu đạt từng phần"],
      ["Unscored question", "Câu không tính điểm, AWS dùng để thử nghiệm; không được đánh dấu trong đề"],
      ["MOST cost-effective", "Rẻ nhất trong các phương án vẫn đáp ứng đủ yêu cầu"],
      ["LEAST operational overhead", "Ít công vận hành nhất: ưu tiên managed service và serverless"],
      ["Constraint", "Ràng buộc: điều kiện mà giải pháp không được vi phạm"],
      ["Trade-off", "Đánh đổi: được điểm này thì mất điểm kia (ví dụ rẻ hơn nhưng chậm hơn)"]
    ]
  },
// ───────────────────────── 0-2 ─────────────────────────
  {
    id: "0-2",
    module: 0,
    title: "AWS Well-Architected Framework cho người thiết kế",
    mins: 25,
    goals: [
      "Kể được sáu trụ cột của AWS Well-Architected Framework và mỗi trụ cột trả lời câu hỏi gì",
      "Nối được bốn domain của đề SAA-C03 với bốn trụ cột tương ứng",
      "Dùng các design principle (nguyên tắc thiết kế) để đoán hướng đáp án của câu tình huống",
      "Giải thích được đánh đổi (trade-off) giữa các trụ cột theo bối cảnh kinh doanh",
      "Biết AWS Well-Architected Tool, lens, milestone và HRI dùng để làm gì"
    ],
    html: `
<h3>Well-Architected Framework là gì?</h3>
<p><b>AWS Well-Architected Framework</b> là bộ tài liệu AWS đúc kết từ việc thiết kế và review hàng nghìn kiến trúc của khách hàng. Nó giúp bạn hiểu <b>ưu và nhược điểm của từng quyết định</b> khi xây hệ thống trên AWS, và cho bạn một cách đo kiến trúc của mình so với best practice. AWS nhấn mạnh rằng một buổi review theo Framework là <b>cuộc trao đổi mang tính xây dựng</b> về các quyết định kiến trúc, không phải một cuộc kiểm toán (audit).</p>
<p>Với người thi SAA-C03, Framework quan trọng vì hai lý do. Thứ nhất, bốn domain của đề chính là bốn trụ cột của Framework. Thứ hai, đáp án đúng của câu tình huống gần như luôn là phương án <b>đi theo một design principle</b> nào đó: tự động hóa thay vì làm tay, managed service thay vì tự dựng, scale ngang thay vì một máy to.</p>
<p>Framework được cập nhật thường xuyên. Bản hiện hành gộp sáu tài liệu trụ cột riêng lẻ trước đây vào một tài liệu thống nhất. Tên sáu trụ cột và tinh thần các nguyên tắc thì ổn định qua nhiều năm, và đó là phần đề thi dựa vào.</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Hãy nghĩ Framework như <b>bảng chấm điểm một tiệm bánh</b> với sáu mục: quy trình vận hành có trơn tru không, két tiền và công thức có được khóa kỹ không, mất điện thì có còn bán được không, giờ cao điểm có làm kịp không, có lãng phí nguyên liệu không, và có tốn điện nước quá mức không. Một tiệm bánh tốt không cần điểm tuyệt đối ở cả sáu mục, nhưng chủ tiệm phải <b>biết mình đang đánh đổi mục nào lấy mục nào</b>.</p>
</div>

<h3>Sáu trụ cột</h3>
<table>
<tr><th>Trụ cột</th><th>Nội dung chính</th><th>Câu hỏi bạn tự hỏi khi thiết kế</th></tr>
<tr><td><b>Operational Excellence</b> (vận hành xuất sắc)</td><td>Chạy và theo dõi workload hiệu quả, liên tục cải tiến quy trình</td><td>Triển khai, giám sát và xử lý sự cố có tự động và lặp lại được không?</td></tr>
<tr><td><b>Security</b> (bảo mật)</td><td>Bảo vệ dữ liệu, hệ thống và tài sản</td><td>Ai được làm gì? Dữ liệu được mã hóa chưa? Có log để truy vết không?</td></tr>
<tr><td><b>Reliability</b> (độ tin cậy)</td><td>Workload làm đúng chức năng, ổn định, mỗi khi được cần đến</td><td>Một thành phần hỏng thì hệ thống có tự phục hồi không?</td></tr>
<tr><td><b>Performance Efficiency</b> (hiệu năng)</td><td>Dùng tài nguyên tính toán hiệu quả để đáp ứng yêu cầu, và giữ được điều đó khi nhu cầu thay đổi</td><td>Đã chọn đúng loại compute, storage, database, mạng cho kiểu truy cập này chưa?</td></tr>
<tr><td><b>Cost Optimization</b> (tối ưu chi phí)</td><td>Mang lại giá trị kinh doanh ở mức giá thấp nhất phù hợp</td><td>Có đang trả tiền cho thứ không dùng không? Mô hình giá có khớp kiểu sử dụng không?</td></tr>
<tr><td><b>Sustainability</b> (bền vững)</td><td>Giảm tiêu thụ năng lượng, tăng hiệu suất, dùng ít tài nguyên nhất có thể</td><td>Có tài nguyên nào chạy không tải không? Có giữ dữ liệu không còn mục đích không?</td></tr>
</table>
<p>Framework cũng định nghĩa vài từ bạn sẽ gặp suốt khóa học. <b>Workload</b> là tập hợp các thành phần cùng tạo ra giá trị kinh doanh (ví dụ "hệ thống đặt bánh online"). <b>Component</b> là code, cấu hình và tài nguyên AWS cùng đáp ứng một yêu cầu. <b>Milestone</b> đánh dấu các thay đổi quan trọng của kiến trúc theo vòng đời sản phẩm.</p>

<h3>Bốn domain của đề = bốn trụ cột</h3>
<table>
<tr><th>Domain SAA-C03</th><th>Trụ cột</th><th>Kiểu đáp án đề thi "thưởng điểm"</th></tr>
<tr><td>1. Design Secure Architectures</td><td>Security</td><td>Least privilege, IAM role thay cho access key dài hạn, mã hóa at rest và in transit, nhiều lớp bảo vệ</td></tr>
<tr><td>2. Design Resilient Architectures</td><td>Reliability</td><td>Multi-AZ, Auto Scaling, tách rời bằng queue, backup và chiến lược DR khớp RPO/RTO</td></tr>
<tr><td>3. Design High-Performing Architectures</td><td>Performance Efficiency</td><td>Dịch vụ purpose-built khớp access pattern, caching, CDN, read replica</td></tr>
<tr><td>4. Design Cost-Optimized Architectures</td><td>Cost Optimization</td><td>Storage class và purchasing option vừa khít nhu cầu, tắt thứ không dùng, serverless cho tải thất thường</td></tr>
</table>
<p>Hai trụ cột còn lại không có domain riêng nhưng vẫn hiện diện. <b>Operational Excellence</b> chính là cụm từ "LEAST operational overhead" trong câu hỏi. <b>Sustainability</b> thường đi cùng hướng với Cost Optimization, vì cả hai đều quy về việc dùng tài nguyên hiệu quả.</p>

<h3>Sáu nguyên tắc thiết kế chung</h3>
<p>Trước khi đi vào từng trụ cột, Framework nêu sáu nguyên tắc chung cho mọi thiết kế trên cloud:</p>
<ul>
<li><b>Stop guessing your capacity needs</b>: ngừng đoán dung lượng. Dùng bao nhiêu lấy bấy nhiêu và scale tự động.</li>
<li><b>Test systems at production scale</b>: dựng môi trường test bằng quy mô production khi cần, test xong thì xóa.</li>
<li><b>Automate with architectural experimentation in mind</b>: tự động hóa để dựng và nhân bản workload với chi phí thấp.</li>
<li><b>Consider evolutionary architectures</b>: kiến trúc tiến hóa dần, không phải quyết định một lần rồi đóng băng.</li>
<li><b>Drive architectures using data</b>: dùng số liệu đo được để quyết định cải tiến.</li>
<li><b>Improve through game days</b>: diễn tập sự cố định kỳ (game day) để tìm điểm yếu.</li>
</ul>
<p>Nguyên tắc đầu tiên xuất hiện nhiều nhất trong đề: bất cứ khi nào tình huống nói "khó dự đoán tải" hay "đang cấp dư tài nguyên", hướng đáp án là <b>elasticity</b> (co giãn) chứ không phải mua máy to hơn.</p>

<h3>Security và Reliability: nguyên tắc → đáp án</h3>
<table>
<tr><th>Design principle</th><th>Nghĩa</th><th>Trong đề thi thường thành</th></tr>
<tr><td>Implement a strong identity foundation</td><td>Least privilege, tách nhiệm vụ, quản lý danh tính tập trung, bớt dùng credential dài hạn</td><td>IAM role, IAM Identity Center, policy hẹp nhất đủ dùng</td></tr>
<tr><td>Maintain traceability</td><td>Giám sát, cảnh báo, kiểm toán mọi thay đổi</td><td>AWS CloudTrail, AWS Config, log tập trung</td></tr>
<tr><td>Apply security at all layers</td><td>Defense in depth: nhiều lớp kiểm soát</td><td>AWS WAF ở edge + security group + network ACL + mã hóa</td></tr>
<tr><td>Protect data in transit and at rest</td><td>Phân loại dữ liệu, mã hóa, kiểm soát truy cập</td><td>AWS KMS, TLS với AWS Certificate Manager</td></tr>
<tr><td>Keep people away from data</td><td>Giảm truy cập tay vào dữ liệu</td><td>Tự động hóa, Systems Manager thay cho SSH trực tiếp</td></tr>
<tr><td>Automatically recover from failure</td><td>Giám sát chỉ số, tự động chạy khắc phục khi vượt ngưỡng</td><td>Health check + Auto Scaling thay instance hỏng, failover tự động</td></tr>
<tr><td>Test recovery procedures</td><td>Chủ động test cách hệ thống hỏng và cách phục hồi</td><td>Diễn tập DR, restore thử bản backup</td></tr>
<tr><td>Scale horizontally to increase aggregate workload availability</td><td>Thay một tài nguyên lớn bằng nhiều tài nguyên nhỏ</td><td>Nhiều instance nhỏ sau load balancer, trải nhiều AZ</td></tr>
<tr><td>Stop guessing capacity</td><td>Theo dõi nhu cầu, tự thêm bớt tài nguyên</td><td>Auto Scaling, dịch vụ serverless</td></tr>
<tr><td>Manage change through automation</td><td>Thay đổi hạ tầng bằng tự động hóa, có theo dõi và review</td><td>AWS CloudFormation (infrastructure as code)</td></tr>
</table>
<p>Security còn hai nguyên tắc nữa: <b>Automate security best practices</b> và <b>Prepare for security events</b> (chuẩn bị sẵn quy trình ứng phó sự cố). Về Reliability, Framework coi <b>resilience</b> (khả năng phục hồi sau gián đoạn và tự lấy thêm tài nguyên khi cần) là trọng tâm. Đó là lý do domain 2 của đề có tên "Design <b>Resilient</b> Architectures".</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Hệ thống đặt bánh cũ của BánhNgon chạy trên <b>một</b> máy chủ lớn. Dịp Trung thu, máy quá tải và sập đúng giờ cao điểm. Minh áp dụng hai nguyên tắc Reliability: "scale horizontally" (thay một máy lớn bằng nhiều máy nhỏ sau một load balancer, trải trên hai Availability Zone) và "stop guessing capacity" (để Auto Scaling tự thêm máy khi đơn tăng, tự bớt khi hết mùa). Kết quả: một máy hỏng không còn kéo sập cả hệ thống, và sau mùa lễ BánhNgon không phải trả tiền cho máy chạy không tải. Một thay đổi, ba trụ cột cùng được lợi: Reliability, Performance Efficiency và Cost Optimization.</p>
</div>

<h3>Performance Efficiency và Cost Optimization: nguyên tắc → đáp án</h3>
<table>
<tr><th>Design principle</th><th>Nghĩa</th><th>Trong đề thi thường thành</th></tr>
<tr><td>Use managed services to reduce operational complexity</td><td>Giao việc khó (NoSQL, transcoding, machine learning…) cho dịch vụ quản lý sẵn</td><td>Amazon DynamoDB, Amazon RDS thay cho database tự cài trên EC2</td></tr>
<tr><td>Deploy workloads closer to your customers</td><td>Triển khai ở nhiều Region để giảm độ trễ</td><td>Amazon CloudFront, AWS Global Accelerator, thêm Region</td></tr>
<tr><td>Build scalable architectures</td><td>Scale lên xuống trong vài phút theo tải</td><td>Serverless, Auto Scaling</td></tr>
<tr><td>Consider mechanical sympathy</td><td>Chọn công nghệ hợp với access pattern; dùng caching</td><td>Đúng loại database/storage, Amazon ElastiCache, DynamoDB Accelerator (DAX)</td></tr>
<tr><td>Design for change and variable demand</td><td>Loosely coupled, chịu được tải đột biến và lỗi một phần</td><td>Amazon SQS làm bộ đệm, throttling, retry có back-off</td></tr>
<tr><td>Adopt a consumption model</td><td>Tài nguyên khớp mức dùng thật; tắt thứ không cần chạy liên tục</td><td>Tắt môi trường dev/test ngoài giờ, on-demand capacity, serverless</td></tr>
<tr><td>Use managed services and automation</td><td>Bớt việc vận hành hạ tầng để tập trung vào tính năng</td><td>Managed service thay vì tự vận hành</td></tr>
<tr><td>Implement granular cost allocation</td><td>Thấy rõ chi phí thuộc về thành phần, đội nào</td><td>Cost allocation tags, AWS Cost Explorer, AWS Budgets</td></tr>
</table>
<p>Cost Optimization còn có <b>Implement Cloud Financial Management</b> và <b>Measure business outcomes relative to costs</b>. Ý chung: mục tiêu không phải là "giảm tiền bằng mọi giá" mà là tỉ lệ tốt nhất giữa chi phí và giá trị kinh doanh.</p>

<h3>Operational Excellence và Sustainability</h3>
<p><b>Operational Excellence</b> có các nguyên tắc như <b>Safely automate where possible</b> (định nghĩa hạ tầng, cấu hình, quy trình bằng code), <b>Make frequent, small, reversible changes</b> (thay đổi nhỏ, thường xuyên, đảo ngược được), <b>Anticipate failure</b>, <b>Implement observability for actionable insights</b> và <b>Use managed services</b>. Trong đề SAA, chúng hiện ra ở từ khóa "LEAST operational overhead": đáp án dùng tính năng có sẵn của managed service gần như luôn thắng đáp án tự viết script.</p>
<p><b>Sustainability</b> có các nguyên tắc như <b>Maximize utilization</b> (right-size để tài nguyên chạy ở mức sử dụng cao, loại bỏ tài nguyên nhàn rỗi) và <b>Minimize the footprint of data and its processing</b> (chỉ giữ dữ liệu còn mục đích kinh doanh, có ngày hết hạn). Bạn sẽ thấy các ý này lặp lại ở module 4 dưới dạng right-sizing và S3 Lifecycle.</p>

<h3>Đánh đổi giữa các trụ cột</h3>
<p>Không kiến trúc nào tối đa được cả sáu trụ cột cùng lúc. Framework nói rõ: bạn <b>đánh đổi giữa các trụ cột theo bối cảnh kinh doanh</b>. Ở môi trường development, có thể giảm chi phí và tác động môi trường bằng cách chấp nhận độ tin cậy thấp hơn. Với hệ thống mission-critical, bạn tối ưu độ tin cậy và chấp nhận chi phí cao hơn. Riêng <b>Security và Operational Excellence thường không bị đem ra đánh đổi</b> với các trụ cột khác.</p>
<table>
<tr><th>Đánh đổi</th><th>Ví dụ</th><th>Đề thi gợi ý bằng</th></tr>
<tr><td>Reliability ↔ Cost</td><td>Database Multi-AZ tốn hơn một instance đơn, nhưng tránh mất doanh thu khi sự cố</td><td>"production", "mission-critical" → chọn dự phòng; "development", "can be recreated" → chọn rẻ</td></tr>
<tr><td>Performance ↔ Cost</td><td>Instance lớn hơn, cache, CDN tốn thêm tiền nhưng giảm độ trễ</td><td>"latency-sensitive" so với "MOST cost-effective"</td></tr>
<tr><td>Security ↔ Cost</td><td>Khóa do khách hàng quản lý trong AWS KMS tốn thêm chi phí request nhưng có audit trail và quyền kiểm soát khóa</td><td>"compliance", "audit", "control key rotation"</td></tr>
<tr><td>Cost ↔ Sustainability</td><td>Thường cùng chiều: dùng tài nguyên hiệu quả thì vừa rẻ vừa "xanh"</td><td>Right-sizing, tắt tài nguyên nhàn rỗi</td></tr>
</table>

<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul>
<li><b>"Cost-optimized" không có nghĩa là "rẻ nhất".</b> Đáp án rẻ nhưng bỏ yêu cầu về độ sẵn sàng hay bảo mật trong đề là đáp án sai. Rẻ nhất <b>trong các phương án đủ yêu cầu</b> mới đúng.</li>
<li><b>Hy sinh bảo mật để tiết kiệm.</b> Nếu một đáp án bỏ mã hóa, mở bucket public hay dùng chung access key để "đơn giản hơn", gần như chắc chắn nó sai.</li>
<li><b>Nhầm Reliability với Performance.</b> Thêm read replica giúp đọc nhanh hơn (performance); Multi-AZ giúp sống sót khi hỏng (reliability). Hai thứ giải quyết hai vấn đề khác nhau.</li>
<li><b>Nhầm Framework với Tool.</b> Framework là tài liệu best practice; AWS Well-Architected Tool là dịch vụ để review workload theo tài liệu đó.</li>
<li><b>Nghĩ review là audit.</b> AWS mô tả review là cuộc trao đổi xây dựng, không phải cơ chế kiểm toán.</li>
</ul>
</div>

<h3>AWS Well-Architected Tool và lens</h3>
<p><b>AWS Well-Architected Tool (AWS WA Tool)</b> là dịch vụ trong Console cung cấp một quy trình nhất quán để đo kiến trúc của bạn theo best practice của AWS. Đây là cách review <b>thủ công, có hướng dẫn</b>: bạn tự trả lời bộ câu hỏi cho workload của mình.</p>
<div class="flow"><span>1. Định nghĩa workload</span><span>2. Trả lời câu hỏi theo từng trụ cột</span><span>3. Tool chỉ ra rủi ro (HRI, MRI)</span><span>4. Improvement plan</span><span>5. Lưu milestone, review lại sau</span></div>
<ul>
<li><b>Workload</b>: đối tượng bạn review, ví dụ "nền tảng đặt bánh BánhNgon".</li>
<li><b>High risk issue (HRI)</b> và <b>medium risk issue (MRI)</b>: rủi ro phát sinh do chưa làm theo một best practice. HRI là thứ cần xử lý trước.</li>
<li><b>Improvement plan</b>: danh sách việc nên làm, rút ra từ câu trả lời của bạn.</li>
<li><b>Milestone</b>: bản chụp trạng thái review tại một thời điểm, để so sánh tiến bộ qua các lần review.</li>
<li><b>Lens</b> (lăng kính): một bộ câu hỏi và best practice. <b>AWS Well-Architected Framework Lens</b> được áp tự động khi bạn định nghĩa workload. Ngoài ra có <b>Lens Catalog</b> (các lens chính thức do AWS tạo và duy trì cho từng loại công nghệ hoặc ngành) và <b>custom lens</b> (lens do bạn tự định nghĩa với trụ cột, câu hỏi và best practice riêng, chia sẻ được cho tài khoản AWS khác). Một workload áp được tối đa <b>20 lens</b>.</li>
</ul>
<p>Tool tích hợp với <b>AWS Trusted Advisor</b> để bạn có thêm dữ liệu khi trả lời câu hỏi review. Gần đây AWS bổ sung <b>Well-Architected optimization</b>, một dịch vụ phân tích tự động dùng AI chạy song song với Tool; exam guide SAA-C03 chỉ liệt kê AWS Well-Architected Tool, nên bạn chỉ cần biết nó tồn tại.</p>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b>
<ul>
<li>"Review a workload against AWS best practices", "identify high risk issues", "improvement plan" → <b>AWS Well-Architected Tool</b>.</li>
<li>"Company-specific best practices / internal governance questions" trong buổi review → <b>custom lens</b>.</li>
<li>"Track architecture improvements over time" → <b>milestone</b> trong Well-Architected Tool.</li>
<li>"Reduce the impact of a single failure" → nhiều tài nguyên nhỏ trải nhiều AZ (scale horizontally).</li>
<li>"Unpredictable demand", "over-provisioned" → Auto Scaling / serverless (stop guessing capacity).</li>
<li>"LEAST operational overhead" → managed service, tính năng có sẵn (Operational Excellence).</li>
<li>Tool nào <b>kiểm tra tự động tài khoản</b> và đưa khuyến nghị theo các hạng mục → AWS Trusted Advisor, không phải Well-Architected Tool (Tool là tự trả lời câu hỏi).</li>
</ul>
</div>
`,
    summary: [
      "Well-Architected Framework có sáu trụ cột: Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, Sustainability.",
      "Bốn domain SAA-C03 ứng với Security, Reliability, Performance Efficiency và Cost Optimization; Operational Excellence hiện ra qua từ khóa LEAST operational overhead.",
      "Đáp án đúng thường đi theo design principle: tự động hóa, managed service, scale ngang, ngừng đoán dung lượng, least privilege, mã hóa.",
      "Các trụ cột đánh đổi nhau theo bối cảnh kinh doanh (dev chấp nhận kém tin cậy để rẻ, mission-critical trả thêm để tin cậy); Security và Operational Excellence thường không bị đánh đổi.",
      "Cost-optimized là giá thấp nhất phù hợp mà vẫn đủ yêu cầu, không phải rẻ nhất tuyệt đối.",
      "AWS Well-Architected Tool: định nghĩa workload, trả lời câu hỏi, nhận HRI/MRI và improvement plan, lưu milestone.",
      "Lens: Framework Lens áp tự động; Lens Catalog do AWS duy trì; custom lens cho best practice riêng của tổ chức."
    ],
    terms: [
      ["Pillar", "Trụ cột: một trong sáu nhóm best practice của Well-Architected Framework"],
      ["Design principle", "Nguyên tắc thiết kế: định hướng chung của mỗi trụ cột, thường là gốc của đáp án đúng"],
      ["Workload", "Tập hợp các thành phần cùng tạo ra giá trị kinh doanh; đơn vị được review"],
      ["Trade-off", "Đánh đổi giữa các trụ cột theo bối cảnh kinh doanh"],
      ["Resilience", "Khả năng phục hồi sau gián đoạn và tự lấy thêm tài nguyên khi cần; trọng tâm của Reliability"],
      ["Scale horizontally", "Scale ngang: thêm nhiều tài nguyên nhỏ thay vì tăng cỡ một tài nguyên"],
      ["Defense in depth", "Phòng thủ nhiều lớp: áp kiểm soát bảo mật ở mọi tầng"],
      ["AWS Well-Architected Tool", "Dịch vụ review workload theo Framework bằng bộ câu hỏi, cho ra rủi ro và improvement plan"],
      ["Lens", "Lăng kính: bộ câu hỏi và best practice áp lên workload (Framework Lens, Lens Catalog, custom lens)"],
      ["High risk issue (HRI)", "Rủi ro mức cao do chưa làm theo một best practice nền tảng"],
      ["Milestone", "Bản ghi trạng thái review tại một thời điểm, dùng để theo dõi cải thiện"],
      ["Game day", "Buổi diễn tập mô phỏng sự cố để kiểm tra hệ thống, quy trình và phản ứng của đội"]
    ]
  },
// ───────────────────────── 0-3 ─────────────────────────
  {
    id: "0-3",
    module: 0,
    title: "Ôn nền tảng kiến trúc: hạ tầng toàn cầu, VPC, IAM, trách nhiệm chung",
    mins: 30,
    goals: [
      "Phân biệt Region, Availability Zone, Local Zone, edge location và biết khi nào thiết kế dùng đến từng loại",
      "Đọc được một VPC cơ bản: public subnet, private subnet, route table, internet gateway, NAT gateway",
      "So sánh security group với network ACL và chọn đúng lớp để chặn hoặc cho phép traffic",
      "Nắm các khối của IAM (root user, user, group, role, policy) và nguyên tắc least privilege",
      "Áp dụng shared responsibility model để biết phần việc nào thuộc về khách hàng với từng loại dịch vụ"
    ],
    html: `
<h3>Vì sao cần ôn lại?</h3>
<p>Bài này gom những kiến thức nền mà bốn module sau coi như bạn đã biết. Ở CLF-C02, bạn chỉ cần <b>gọi đúng tên</b> từng khái niệm. Ở SAA-C03, bạn phải <b>dùng</b> chúng để thiết kế: đặt tài nguyên ở đâu để chịu được sự cố, subnet nào được ra internet, ai được gọi API nào. Nếu bạn vừa học xong CLF, hãy đọc nhanh và chú ý các phần "góc nhìn thiết kế". Chi tiết sâu hơn nằm ở module 1 (bảo mật, VPC, IAM) và module 2 (Multi-AZ, DR).</p>

<div class="box idea"><b>🧠 Hiểu đơn giản</b>
<p>Xem AWS như một <b>chuỗi khu công nghiệp</b>. Mỗi <b>Region</b> là một khu công nghiệp ở một vùng địa lý. Trong khu có vài <b>Availability Zone</b>: các cụm nhà xưởng tách biệt nhau về điện và vị trí, cháy cụm này không lan sang cụm kia. <b>VPC</b> là lô đất có hàng rào bạn thuê trong khu; <b>subnet</b> là từng gian xưởng trong lô đất, mỗi gian nằm trọn trong một cụm. <b>IAM</b> là hệ thống thẻ ra vào: ai được vào gian nào, làm gì. Còn <b>edge location</b> là các quầy giao hàng đặt gần khu dân cư để khách nhận hàng nhanh.</p>
</div>

<h3>Region và Availability Zone</h3>
<p><b>Region</b> là một vùng địa lý tách biệt, nơi AWS đặt hạ tầng. Mỗi Region được cô lập hoàn toàn với các Region khác. Mỗi Region có <b>ít nhất ba Availability Zone (AZ)</b>. AZ là các phần hạ tầng <b>cách ly vật lý</b> với nhau, nhưng nối với nhau bằng mạng băng thông cao, độ trễ thấp qua cáp quang riêng có dự phòng, và traffic giữa các AZ được mã hóa.</p>
<p>Khi chọn Region, người thiết kế cân bốn yếu tố:</p>
<table>
<tr><th>Yếu tố</th><th>Câu hỏi</th></tr>
<tr><td>Tuân thủ và nơi lưu dữ liệu</td><td>Luật hoặc hợp đồng có buộc dữ liệu nằm trong một quốc gia không?</td></tr>
<tr><td>Độ trễ</td><td>Region nào gần phần lớn người dùng?</td></tr>
<tr><td>Dịch vụ và tính năng</td><td>Region đó đã có dịch vụ mình cần chưa? (Không phải Region nào cũng có đủ)</td></tr>
<tr><td>Chi phí</td><td>Giá cùng một dịch vụ khác nhau giữa các Region</td></tr>
</table>
<p>Các Region ra mắt sau ngày 20/3/2019 là <b>opt-in Region</b>: bạn phải bật (enable) trước khi dùng. Các Region cũ hơn được bật sẵn.</p>
<p><b>Góc nhìn thiết kế:</b> đề nói "highly available" thì câu trả lời mặc định là <b>trải tài nguyên trên ít nhất hai AZ</b> trong một Region. Đề nói "disaster recovery nếu cả Region gặp sự cố" hoặc "người dùng toàn cầu, độ trễ thấp" thì mới cần nghĩ đến <b>nhiều Region</b>. Nhiều Region tốn tiền và phức tạp hơn nhiều, nên đừng chọn khi đề chỉ yêu cầu chịu được hỏng một AZ.</p>

<h3>Edge location, Local Zone và các lựa chọn "gần người dùng"</h3>
<table>
<tr><th>Loại hạ tầng</th><th>Là gì</th><th>Dùng khi</th></tr>
<tr><td><b>Edge location</b> (point of presence)</td><td>Mạng lưới trung tâm dữ liệu trên toàn thế giới mà Amazon CloudFront dùng để cache và phân phối nội dung. Request của người dùng được đưa tới edge location có độ trễ thấp nhất</td><td>Phân phối nội dung tĩnh và động cho người dùng ở xa Region; cũng là nơi chạy AWS Global Accelerator, Route 53</td></tr>
<tr><td><b>AWS Local Zones</b></td><td>Đặt compute, storage, database và một số tài nguyên AWS chọn lọc gần các trung tâm dân cư và công nghiệp lớn</td><td>Ứng dụng cần độ trễ rất thấp tới người dùng ở một thành phố cụ thể (game real-time, live streaming), hoặc yêu cầu lưu dữ liệu tại địa phương</td></tr>
<tr><td><b>AWS Wavelength</b></td><td>Hạ tầng AWS đặt trong mạng của nhà mạng viễn thông</td><td>Ứng dụng di động cần độ trễ cực thấp qua mạng 5G</td></tr>
<tr><td><b>AWS Outposts</b></td><td>Hạ tầng AWS đặt tại data center của chính bạn</td><td>Workload phải chạy on-premises nhưng muốn dùng cùng API và dịch vụ AWS</td></tr>
</table>
<p>Điểm dễ nhầm: edge location <b>không</b> phải nơi bạn chạy EC2 hay database. Nó chủ yếu để cache và định tuyến. Muốn chạy compute gần người dùng ở một thành phố thì dùng Local Zone. Bật Local Zone không mất thêm phí; bạn chỉ trả cho tài nguyên triển khai ở đó, với giá khác giá ở Region mẹ.</p>

<h3>VPC, subnet và route table</h3>
<p><b>Amazon VPC</b> (Virtual Private Cloud) là mạng ảo riêng, cô lập về logic, của bạn trên AWS. Bạn chọn dải địa chỉ IP (CIDR block) cho VPC rồi chia thành các <b>subnet</b>. Hai quy tắc phải thuộc:</p>
<ul>
<li>VPC nằm trong <b>một Region</b> và trải trên các AZ của Region đó.</li>
<li>Mỗi subnet nằm <b>trọn trong một AZ</b> và không thể trải qua nhiều AZ. Vì vậy muốn Multi-AZ thì phải có subnet ở từng AZ.</li>
</ul>
<p>Mỗi subnet gắn với một <b>route table</b> (bảng định tuyến): danh sách các route, mỗi route gồm <b>destination</b> (dải IP đích) và <b>target</b> (đi qua đâu: internet gateway, NAT gateway, VPC peering connection, VPN…). Subnet nào chưa gắn route table riêng thì dùng <b>main route table</b> của VPC. Mọi route table đều có sẵn <b>local route</b> để các tài nguyên trong VPC nói chuyện với nhau. Khi nhiều route cùng khớp, AWS dùng route <b>cụ thể nhất</b> (longest prefix match).</p>
<p>Loại subnet được quyết định bởi <b>cách định tuyến</b>, không phải bởi tên bạn đặt:</p>
<table>
<tr><th>Loại subnet</th><th>Route table</th><th>Thường đặt gì</th></tr>
<tr><td><b>Public subnet</b></td><td>Có route trực tiếp tới internet gateway</td><td>Load balancer hướng internet, NAT gateway, bastion host</td></tr>
<tr><td><b>Private subnet</b></td><td>Không có route trực tiếp tới internet gateway; muốn ra internet phải qua thiết bị NAT</td><td>Application server, database</td></tr>
<tr><td><b>Isolated subnet</b></td><td>Không có route nào ra ngoài VPC</td><td>Dữ liệu nhạy cảm chỉ cần được truy cập từ trong VPC</td></tr>
</table>

<h3>Internet gateway và NAT gateway</h3>
<table>
<tr><th></th><th>Internet gateway</th><th>NAT gateway</th></tr>
<tr><td>Vai trò</td><td>Cho phép liên lạc <b>hai chiều</b> giữa VPC và internet</td><td>Cho instance trong private subnet <b>đi ra</b> ngoài; bên ngoài <b>không thể chủ động kết nối vào</b></td></tr>
<tr><td>Điều kiện</td><td>Gắn vào VPC, có route trong route table, và tài nguyên phải có public IPv4 hoặc IPv6</td><td>Public NAT gateway đặt trong public subnet và gắn Elastic IP; private subnet có route 0.0.0.0/0 trỏ tới nó</td></tr>
<tr><td>Độ sẵn sàng</td><td>Thành phần scale ngang, có dự phòng, sẵn sàng cao; không gây giới hạn băng thông</td><td>Tạo trong <b>một AZ cụ thể</b>, có dự phòng trong AZ đó</td></tr>
<tr><td>Chi phí</td><td>Không tính phí cho bản thân internet gateway (vẫn có phí data transfer)</td><td>Tính theo <b>mỗi giờ</b> tồn tại và <b>mỗi GB</b> dữ liệu xử lý</td></tr>
</table>
<div class="flow"><span>Instance trong private subnet</span><span>Route 0.0.0.0/0 → NAT gateway</span><span>NAT gateway (public subnet)</span><span>Internet gateway</span><span>Internet</span></div>
<p><b>Góc nhìn thiết kế:</b> nếu nhiều AZ dùng chung một NAT gateway và AZ chứa NAT gateway gặp sự cố, tài nguyên ở các AZ khác mất đường ra internet. Thiết kế chịu lỗi là <b>mỗi AZ một NAT gateway</b>; thiết kế tiết kiệm cho môi trường dev là một NAT gateway dùng chung. Nếu private subnet chỉ cần gọi Amazon S3 hoặc DynamoDB thì dùng <b>gateway VPC endpoint</b>, không cần NAT gateway và không mất thêm phí (lab 5-3 cho bạn tự tay làm điều này; bài 4-7 phân tích chi phí).</p>

<div class="box example"><b>🍰 Ví dụ: BánhNgon</b>
<p>Minh thiết kế VPC cho nền tảng đặt bánh trên hai AZ. Mỗi AZ có một public subnet và một private subnet. Application Load Balancer nằm ở hai public subnet và nhận request từ khách. Các máy chủ ứng dụng nằm ở private subnet: khách không thể gọi thẳng vào chúng. Database nằm ở private subnet riêng, security group của nó chỉ cho phép kết nối từ security group của máy chủ ứng dụng. Máy chủ ứng dụng cần tải bản vá từ internet nên đi qua NAT gateway; riêng việc đọc ghi ảnh sản phẩm trên S3 thì đi qua gateway VPC endpoint để không tốn phí xử lý dữ liệu của NAT gateway. Một AZ gặp sự cố, AZ còn lại vẫn phục vụ.</p>
</div>

<h3>Security group và network ACL</h3>
<table>
<tr><th>Đặc điểm</th><th>Security group</th><th>Network ACL</th></tr>
<tr><td>Cấp hoạt động</td><td>Instance (chính xác là network interface)</td><td>Subnet</td></tr>
<tr><td>Loại rule</td><td>Chỉ có <b>allow</b></td><td>Có cả <b>allow</b> và <b>deny</b></td></tr>
<tr><td>Trạng thái</td><td><b>Stateful</b>: traffic trả về tự động được phép</td><td><b>Stateless</b>: traffic trả về phải được cho phép bằng rule riêng</td></tr>
<tr><td>Cách đánh giá</td><td>Xét tất cả rule rồi mới quyết định</td><td>Xét theo số thứ tự tăng dần, khớp rule nào thì dừng ở đó</td></tr>
<tr><td>Mặc định</td><td>Chỉ traffic được rule cho phép mới tới được tài nguyên</td><td>Network ACL mặc định của VPC cho phép mọi traffic vào và ra</td></tr>
</table>
<p>AWS khuyên dùng security group làm cơ chế chính, còn network ACL là lớp phụ (defense in depth). Security group có một điểm rất mạnh: rule có thể <b>tham chiếu một security group khác</b> làm nguồn, ví dụ "cho phép cổng database từ security group của tầng ứng dụng", không cần biết địa chỉ IP.</p>

<div class="box trap"><b>⚠️ Bẫy hay gặp</b>
<ul>
<li><b>"Chặn một địa chỉ IP cụ thể"</b> → network ACL (hoặc AWS WAF ở tầng ứng dụng). Security group không có rule deny.</li>
<li><b>Quên chiều trả về của network ACL.</b> Vì stateless, bạn phải mở cả chiều ra cho traffic phản hồi (dải ephemeral port). Security group thì không cần.</li>
<li><b>Tưởng private subnet là do tên.</b> Subnet là public hay private do route table quyết định. Một subnet tên "private" mà có route tới internet gateway thì vẫn là public.</li>
<li><b>Instance ở public subnet nhưng không ra được internet.</b> Thiếu public IPv4 (hoặc Elastic IP). Có route tới internet gateway là chưa đủ.</li>
<li><b>Đặt NAT gateway trong private subnet.</b> Public NAT gateway phải nằm ở public subnet.</li>
<li><b>Nhầm edge location với AZ.</b> Edge location không chạy EC2 hay RDS của bạn.</li>
</ul>
</div>

<h3>IAM: ai được làm gì</h3>
<p><b>AWS Identity and Access Management (IAM)</b> trả lời hai câu hỏi: bạn là ai (authentication) và bạn được làm gì (authorization).</p>
<table>
<tr><th>Khối</th><th>Là gì</th><th>Góc nhìn thiết kế</th></tr>
<tr><td><b>Root user</b></td><td>Danh tính được tạo cùng tài khoản, có toàn quyền với mọi dịch vụ và tài nguyên</td><td>Không dùng cho việc hằng ngày; bật MFA; chỉ dùng cho các việc bắt buộc phải là root</td></tr>
<tr><td><b>IAM user</b></td><td>Danh tính trong tài khoản, có quyền cụ thể, dành cho một người hoặc một ứng dụng; dùng credential dài hạn</td><td>Hạn chế dùng. Với con người, AWS khuyên federation qua identity provider (IAM Identity Center) để dùng credential tạm thời</td></tr>
<tr><td><b>IAM user group</b></td><td>Tập hợp các IAM user</td><td>Gắn policy cho group thay vì từng user</td></tr>
<tr><td><b>IAM role</b></td><td>Danh tính có quyền cụ thể nhưng không gắn với một người; được "assume" để nhận credential tạm thời</td><td>Cách cấp quyền cho workload (EC2, Lambda), cho truy cập cross-account và cho người dùng federated</td></tr>
<tr><td><b>Policy</b></td><td>Tài liệu JSON định nghĩa quyền: Effect, Action, Resource, Condition</td><td>Identity-based policy gắn vào user/group/role; resource-based policy gắn vào tài nguyên (ví dụ bucket policy)</td></tr>
</table>
<p>Ba quy tắc đánh giá quyền đáng nhớ nhất:</p>
<ul>
<li>Mặc định mọi thứ đều bị từ chối, trừ khi có policy cho phép.</li>
<li>Một <b>explicit deny</b> ở bất kỳ policy nào luôn thắng mọi allow.</li>
<li>Trong cùng một tài khoản, quyền hiệu lực là <b>hợp</b> của identity-based policy và resource-based policy. Còn service control policy (SCP) của AWS Organizations và permissions boundary thì chỉ <b>giới hạn</b> quyền tối đa, tự chúng không cấp quyền nào.</li>
</ul>
<p><b>Least privilege</b> (quyền tối thiểu) nghĩa là chỉ cấp đúng những quyền cần cho công việc: hành động nào, trên tài nguyên nào, trong điều kiện nào. Có thể bắt đầu bằng AWS managed policy rồi thu hẹp dần. Trong đề thi, đáp án "gắn IAM role cho EC2 instance" luôn thắng đáp án "lưu access key trong file cấu hình hoặc trong code".</p>

<h3>Shared responsibility model</h3>
<p>Bảo mật và vận hành trên cloud là trách nhiệm chung. AWS chịu trách nhiệm <b>"of the cloud"</b>: hạ tầng chạy các dịch vụ, gồm phần cứng, phần mềm nền, mạng và cơ sở vật chất. Khách hàng chịu trách nhiệm <b>"in the cloud"</b>: phần mình cấu hình và đưa lên. Ranh giới <b>dịch chuyển theo loại dịch vụ</b>:</p>
<table>
<tr><th>Loại dịch vụ</th><th>Ví dụ</th><th>Khách hàng lo</th><th>AWS lo</th></tr>
<tr><td>Hạ tầng (IaaS)</td><td>Amazon EC2</td><td>Hệ điều hành guest (cập nhật, vá lỗi), phần mềm cài trên instance, cấu hình security group, dữ liệu</td><td>Host, tầng ảo hóa, phần cứng, data center</td></tr>
<tr><td>Dịch vụ quản lý sẵn</td><td>Amazon RDS</td><td>Cấu hình mạng và quyền truy cập, dữ liệu, chọn bật các tùy chọn sẵn sàng cao và backup</td><td>Thêm phần vận hành hệ điều hành và phần mềm database</td></tr>
<tr><td>Dịch vụ trừu tượng (abstracted)</td><td>Amazon S3, Amazon DynamoDB</td><td>Dữ liệu: phân loại, tùy chọn mã hóa, backup, versioning, replication; phân quyền bằng IAM</td><td>Hạ tầng, hệ điều hành và nền tảng</td></tr>
</table>
<p><b>Góc nhìn thiết kế:</b> càng dùng dịch vụ quản lý sẵn, phần việc của bạn càng ít. Đó là lý do "LEAST operational overhead" kéo đáp án về phía managed service và serverless. Nhưng có ba thứ <b>luôn</b> là của khách hàng dù dùng dịch vụ nào: dữ liệu, phân quyền truy cập (IAM), và cấu hình các tùy chọn bảo mật mà dịch vụ cung cấp.</p>

<div class="box exam"><b>🎯 Đề thi hay hỏi</b>
<ul>
<li>"Highly available trong một Region" → tài nguyên ở <b>ít nhất hai AZ</b>, mỗi AZ có subnet riêng.</li>
<li>"Instance ở private subnet cần tải bản vá từ internet, không cho internet kết nối vào" → <b>NAT gateway</b> ở public subnet.</li>
<li>"Private subnet chỉ cần truy cập S3 / DynamoDB, không qua internet, chi phí thấp nhất" → <b>gateway VPC endpoint</b>.</li>
<li>"Chặn một dải IP đang tấn công" ở tầng mạng → <b>network ACL</b> (deny rule).</li>
<li>"Chỉ tầng ứng dụng được nối tới database" → security group của database tham chiếu <b>security group của tầng ứng dụng</b>.</li>
<li>"Ứng dụng trên EC2 cần gọi S3 an toàn" → <b>IAM role</b> gắn vào instance (instance profile), không dùng access key.</li>
<li>"Ai vá hệ điều hành của EC2?" → khách hàng. "Ai vá hạ tầng bên dưới S3?" → AWS.</li>
<li>"Độ trễ thấp cho người dùng toàn cầu, nội dung tĩnh" → <b>CloudFront</b> (edge location). "Chạy compute với độ trễ rất thấp cho người dùng ở một thành phố lớn xa Region" → <b>Local Zone</b>.</li>
</ul>
</div>
`,
    summary: [
      "Mỗi Region có ít nhất ba AZ cách ly vật lý; highly available nghĩa là trải ít nhất hai AZ, còn nhiều Region dành cho DR cấp Region hoặc người dùng toàn cầu.",
      "Edge location để cache và định tuyến (CloudFront); Local Zone để chạy compute gần một thành phố; Outposts để chạy tại data center của bạn.",
      "Subnet nằm trọn trong một AZ; public hay private do route table quyết định (có hay không có route tới internet gateway).",
      "Internet gateway cho liên lạc hai chiều và không tính phí riêng; NAT gateway chỉ cho chiều đi ra, nằm trong một AZ, tính phí theo giờ và theo GB.",
      "Security group: cấp instance, stateful, chỉ allow. Network ACL: cấp subnet, stateless, có allow và deny, xét theo số thứ tự.",
      "IAM: root user chỉ dùng khi bắt buộc; ưu tiên role và credential tạm thời; least privilege; explicit deny luôn thắng.",
      "Shared responsibility: AWS lo hạ tầng (of the cloud), khách hàng lo dữ liệu, phân quyền và cấu hình (in the cloud); dịch vụ càng managed thì phần của khách hàng càng ít."
    ],
    terms: [
      ["Region", "Vùng địa lý tách biệt chứa hạ tầng AWS, gồm nhiều Availability Zone"],
      ["Availability Zone (AZ)", "Phần hạ tầng cách ly vật lý trong một Region; đơn vị cơ bản để thiết kế sẵn sàng cao"],
      ["Edge location", "Điểm hiện diện của CloudFront gần người dùng, dùng để cache và phân phối nội dung"],
      ["Local Zone", "Phần mở rộng của Region đặt gần thành phố lớn để chạy tài nguyên với độ trễ thấp"],
      ["Public subnet", "Subnet có route trực tiếp tới internet gateway"],
      ["Private subnet", "Subnet không có route trực tiếp tới internet gateway; ra internet qua thiết bị NAT"],
      ["Route table", "Bảng định tuyến: tập các route (destination → target) áp cho subnet"],
      ["NAT gateway", "Dịch vụ NAT quản lý sẵn: cho private subnet đi ra ngoài, không cho bên ngoài kết nối vào"],
      ["Security group", "Tường lửa stateful ở cấp instance, chỉ có rule allow"],
      ["Network ACL", "Lớp lọc stateless ở cấp subnet, có rule allow và deny, xét theo thứ tự số"],
      ["IAM role", "Danh tính có quyền, không gắn với một người, được assume để nhận credential tạm thời"],
      ["Least privilege", "Quyền tối thiểu: chỉ cấp đúng quyền cần cho công việc"]
    ]
  },
);
