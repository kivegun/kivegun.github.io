/* Ngân hàng câu hỏi chương 2. Thêm câu mới ở CUỐI mỗi mảng để mã câu cũ không đổi.
   Trong mỗi câu chọn đáp án, lựa chọn đầu tiên là đáp án đúng (khi chơi sẽ xáo). */
(function () {
  "use strict";
  const ACTS = [
    { id: "thuatngu", n: "Trò chơi 1. Đây là thứ gì?" }, { id: "lenh", n: "Trò chơi 2. Tập gõ lệnh conda" },
    { id: "chonlenh", n: "Trò chơi 3. Lệnh nào đúng?" }, { id: "loi", n: "Trò chơi 4. Bắt bệnh thông báo lỗi" },
    { id: "ide", n: "Trò chơi 5. Mở công cụ nào?" }, { id: "ontap", n: "Ôn tập cuối chương" }];

  const G = "Gói (package)", M = "Môi trường", Q = "Trình quản lý gói", I = "IDE";
  const thuatngu = [
    [G, "NumPy", "Thư viện tính toán trên mảng số."], [G, "pandas", "Thư viện xử lý dữ liệu dạng bảng."], [G, "scikit-learn", "Thư viện học máy dùng suốt học phần này."],
    [G, "Matplotlib", "Thư viện vẽ biểu đồ."], [G, "opencv-python", "Thư viện xử lý ảnh, khi dùng thì import cv2."], [G, "TensorFlow", "Thư viện học sâu."], [G, "SciPy", "Thư viện tính toán khoa học."],
    [M, "base", "Môi trường có sẵn sau khi cài Anaconda."], [M, "Một thư mục riêng chứa Python 3.12 cùng các gói của một dự án", "Đó chính là một môi trường."], [M, "Thứ được đổi khi gõ conda activate", "Lệnh này kích hoạt một môi trường."],
    [M, "Dòng có dấu * trong kết quả của conda info --envs", "Dấu * chỉ môi trường đang hoạt động."], [M, "Tên nằm trong ngoặc ở đầu dòng lệnh, ví dụ (HUE)", "Dấu nhắc lệnh cho biết đang ở môi trường nào."], [M, "Nơi giữ numpy 1.26 cho dự án cũ mà không đụng tới numpy 2 của dự án mới", "Mỗi môi trường có bộ gói riêng."], [M, "Thứ được tạo ra bằng conda create", "Lệnh này tạo môi trường mới."],
    [Q, "conda", "Cài gói và quản lý môi trường bằng dòng lệnh."], [Q, "pip", "Cài gói Python từ kho PyPI."], [Q, "Công cụ tự tìm các gói phụ thuộc khi cài scikit-learn", "Đó là việc của conda hoặc pip."],
    [Q, "Công cụ cho biết gói nào có bản mới để cập nhật", "Ví dụ conda update."], [Q, "Công cụ nhận lệnh install numpy", "Cả conda và pip đều có lệnh install."], [Q, "Công cụ Navigator gọi ngầm bên dưới khi bạn bấm Create", "Navigator là giao diện, conda làm việc thật."], [Q, "Công cụ tải gói từ kho PyPI", "Đó là pip."],
    [I, "JupyterLab", "Viết và chạy code theo từng ô trên trình duyệt."], [I, "Spyder", "Giao diện có cửa sổ xem biến, đi kèm Anaconda."], [I, "PyCharm", "Công cụ của JetBrains cho dự án Python."],
    [I, "Google Colab", "Notebook chạy trên máy chủ của Google."], [I, "Nơi bạn viết code, bấm chạy và xem kết quả", "Đó là môi trường phát triển tích hợp."], [I, "Phần mềm có trình gỡ lỗi cho phép dừng ở từng dòng code", "Trình gỡ lỗi là một phần của IDE."], [I, "Phần mềm tự gợi ý tên hàm khi bạn đang gõ code", "Tự hoàn thành mã là tính năng của IDE."],
  ].map((r, i) => ({ id: "k-thuatngu-" + (i + 1), a: r[0], q: r[1], why: r[2] }));

  const chonlenh = [
    ["Xem conda đã cài chưa và là phiên bản nào.", ["conda --version", "conda version show", "python --version", "conda search conda"], "Nếu hiện số phiên bản thì conda đã sẵn sàng."],
    ["Tạo môi trường tên HUE với Python 3.12.", ["conda create --name HUE python=3.12", "conda activate HUE python=3.12", "conda install HUE python=3.12", "conda env HUE --python 3.12"], "create tạo mới, --name đặt tên, python=3.12 chọn phiên bản."],
    ["Chuyển sang môi trường HUE đã có.", ["conda activate HUE", "conda create HUE", "conda env HUE", "conda install HUE"], "activate kích hoạt môi trường."],
    ["Quay về môi trường base.", ["conda activate", "conda base --name", "conda exit base", "conda remove base"], "activate không kèm tên sẽ về base."],
    ["Liệt kê mọi môi trường đang có.", ["conda info --envs", "conda list", "conda search envs", "pip list"], "conda env list cũng cho kết quả tương tự."],
    ["Xem các gói trong môi trường hiện tại.", ["conda list", "conda info --envs", "conda search", "conda env list"], "conda list in tên và phiên bản từng gói."],
    ["Xem các gói của môi trường CV khi đang đứng ở base.", ["conda list -n CV", "conda activate list CV", "conda info CV", "pip list -n CV"], "Tham số -n chỉ định môi trường, không cần kích hoạt."],
    ["Cài scipy vào môi trường CV khi đang đứng ở base.", ["conda install --name CV scipy", "conda install scipy", "pip install --name CV scipy", "conda create --name CV scipy"], "Không có --name thì gói được cài vào base. pip không có tham số này."],
    ["Kho có những phiên bản pandas nào?", ["conda search pandas", "conda list pandas", "conda install pandas", "conda info pandas"], "search hỏi kho, còn list chỉ nhìn trong máy."],
    ["Cài scipy đúng phiên bản 1.14 bằng conda.", ["conda install scipy=1.14", "conda install scipy 1.14", "conda install scipy --1.14", "conda update scipy=1.14"], "conda ghi phiên bản sau một dấu bằng."],
    ["Cài numpy đúng phiên bản 2.0.2 bằng pip.", ["pip install numpy==2.0.2", "pip install numpy=2.0.2", "pip install numpy 2.0.2", "pip numpy==2.0.2"], "pip dùng hai dấu bằng."],
    ["Cài một lúc cả numpy và pandas.", ["conda install numpy pandas", "conda install numpy & pandas", "conda install numpy, pandas", "conda install numpy+pandas"], "Các tên gói cách nhau bằng dấu cách."],
    ["Cập nhật numpy lên bản mới.", ["conda update numpy", "conda create numpy", "conda search numpy", "conda list numpy"], "update chỉ dùng với gói đã cài."],
    ["Xóa môi trường tên thu.", ["conda env remove -n thu", "conda deactivate thu", "conda remove thu", "conda delete thu"], "conda remove -n thu --all cũng được."],
    ["Cài lazypredict khi kênh mặc định của conda không có gói này.", ["pip install lazypredict", "conda create lazypredict", "conda install lazypredict", "python install lazypredict"], "Gói không có trong kênh mặc định thì dùng pip, hoặc thêm kênh conda-forge."],
    ["Tạo môi trường doan có sẵn pandas và matplotlib.", ["conda create -n doan pandas matplotlib", "conda create pandas matplotlib doan", "conda install -n doan pandas matplotlib", "conda activate doan pandas matplotlib"], "Liệt kê gói ngay trong lệnh tạo. install cần môi trường đã tồn tại."],
    ["Xem Python của môi trường hiện tại là phiên bản nào.", ["python --version", "conda --version", "pip --version python", "conda python"], "conda --version cho biết phiên bản của conda, không phải Python."],
    ["Cập nhật chính conda.", ["conda update conda", "conda install --new", "pip update conda", "conda create conda"], "Chạy lệnh này khi đang ở base."],
    ["Muốn dùng import cv2 trong môi trường hiện tại.", ["pip install opencv-python", "pip install cv2", "conda install cv2", "import opencv-python"], "cv2 là tên khi import, tên gói là opencv-python."],
    ["Muốn dùng import sklearn trong môi trường hiện tại.", ["conda install scikit-learn", "conda install sklearn", "conda activate sklearn", "conda search sklearn"], "Tên gói là scikit-learn, tên khi import là sklearn."],
    ["Cài biopython từ kênh conda-forge.", ["conda install -c conda-forge biopython", "conda install -n conda-forge biopython", "conda activate conda-forge biopython", "conda search conda-forge biopython"], "-c chọn kênh, -n chọn môi trường."],
    ["Kiểm tra pandas đã dùng được chưa mà không mở notebook.", ["python -c \"import pandas\"", "conda import pandas", "import pandas", "conda run import"], "Không báo lỗi nghĩa là dùng được."],
    ["Gỡ gói seaborn khỏi môi trường hiện tại.", ["conda remove seaborn", "conda env remove -n seaborn", "conda deactivate seaborn", "conda update seaborn"], "env remove xóa cả môi trường, không phải một gói."],
    ["Tắt môi trường hiện tại và trở lại môi trường trước đó.", ["conda deactivate", "conda remove --all", "conda env remove", "conda close"], "deactivate không xóa gì cả."],
  ].map((r, i) => ({ id: "k-chonlenh-" + (i + 1), q: r[0], o: r[1], a: r[1][0], why: r[2] }));

  const loi = [
    ["ModuleNotFoundError: No module named 'pandas'", ["Môi trường đang dùng chưa có pandas", "Tệp dữ liệu cần đọc bằng pandas bị hỏng", "Python chưa được cài trên máy này", "Code sai cú pháp ở dòng import"], "Kiểm tra đang ở môi trường nào rồi cài gói vào đúng chỗ đó."],
    ["Gõ pip install cv2 thì báo: No matching distribution found for cv2", ["cv2 không phải tên gói trên kho", "Máy không có kết nối mạng", "Python quá mới so với cv2", "Thiếu quyền quản trị Windows"], "Tên gói là opencv-python."],
    ["EnvironmentNameNotFound: Could not find conda environment: hue", ["Chưa có môi trường tên hue", "Chưa cài gói có tên là hue", "conda chưa được cài", "Môi trường hue bị khóa"], "Xem lại tên bằng conda info --envs, chú ý chữ hoa, chữ thường."],
    ["'conda' is not recognized as an internal or external command", ["Cửa sổ lệnh không tìm thấy conda", "Phiên bản conda trên máy đã quá cũ", "Môi trường base đã bị xóa mất", "Ổ đĩa đã hết dung lượng trống"], "Trên Windows hãy mở Anaconda Prompt thay vì Command Prompt thường."],
    ["The following packages are not available from current channels: tensorflo", ["Gõ sai tên gói", "Máy thiếu bộ nhớ RAM", "Môi trường chưa kích hoạt", "conda cần được cập nhật"], "Tên đúng là tensorflow."],
    ["conda list –n HUE báo: unrecognized arguments", ["Dấu gạch chép từ slide không phải dấu trừ", "conda list không nhận tên môi trường", "Tên môi trường không được viết hoa", "Phải kích hoạt HUE trước khi xem"], "Word và PowerPoint hay tự đổi dấu trừ thành dấu gạch ngang dài."],
    ["PackageNotInstalledError khi gõ conda update pandas", ["Môi trường này chưa cài pandas", "pandas trong máy đã là bản mới nhất", "Kho gói không còn pandas nữa", "Tên lệnh update bị viết sai"], "Chưa cài thì dùng install, không dùng update."],
    ["pip install numpy=2.0.2 báo: Invalid requirement", ["pip cần hai dấu bằng", "Phiên bản 2.0.2 không có thật", "numpy chỉ cài được bằng conda", "Phải gỡ numpy cũ trước"], "Viết numpy==2.0.2. conda mới dùng một dấu bằng."],
    ["Đã cài seaborn trong Anaconda Prompt, nhưng notebook vẫn báo không có seaborn", ["Notebook đang chạy ở môi trường khác", "seaborn không dùng được trong notebook", "Phải khởi động lại máy tính", "Notebook chỉ nhận gói cài bằng pip"], "Chọn lại kernel hoặc cài gói vào môi trường mà notebook đang dùng."],
    ["ArgumentError: one of the arguments -n/--name -p/--prefix is required", ["Lệnh create thiếu tên môi trường", "Lệnh create thiếu tên gói", "Tên môi trường quá dài", "Chưa chọn phiên bản Python"], "Thêm --name và một cái tên."],
    ["The following packages are incompatible: python 3.9, numpy=2.4 would require python >=3.11", ["Phiên bản numpy này cần Python mới hơn", "Máy tính không đủ mạnh", "numpy và Python không dùng chung được", "Kho gói đang bảo trì"], "Tạo môi trường với Python mới hơn hoặc chọn numpy cũ hơn."],
    ["CondaEnvironmentError: Cannot remove current environment", ["Đang đứng trong môi trường muốn xóa", "Môi trường đó không tồn tại", "Môi trường vẫn còn gói bên trong", "Phải gỡ Anaconda trước"], "Gõ conda activate để về base rồi xóa."],
    ["Do you accept the Terms of Service (ToS) for https://repo.anaconda.com/pkgs/main?", ["Câu hỏi đồng ý điều khoản, không phải lỗi", "Máy đã nhiễm phần mềm độc hại từ mạng", "Gói sắp cài phải trả tiền mới dùng được", "conda trên máy đã hết hạn dùng thử"], "Đọc điều khoản rồi chọn a để đồng ý hoặc r để từ chối."],
    ["'import' is not recognized as an internal or external command", ["Gõ lệnh Python vào cửa sổ lệnh", "Chưa cài gói tên import", "Python bị lỗi khi cài đặt", "Môi trường base đang tắt"], "Lệnh import phải gõ trong Python hoặc notebook."],
    ["EnvironmentLocationNotFound: Not a conda environment, khi gõ conda install -n CV scipy", ["Môi trường CV chưa được tạo", "scipy không có trong kho", "CV là tên bị cấm", "scipy đã được cài rồi"], "Tạo môi trường bằng conda create trước."],
    ["FileNotFoundError: No such file or directory: 'data.csv'", ["Đường dẫn tới tệp không đúng", "Chưa cài pandas", "Tệp CSV quá lớn", "Môi trường sai phiên bản"], "Kiểm tra thư mục đang chạy code và tên tệp."],
  ].map((r, i) => ({ id: "k-loi-" + (i + 1), q: r[0], o: r[1], a: r[1][0], why: r[2] }));

  const JL = "JupyterLab", SP = "Spyder", PC = "PyCharm", CO = "Google Colab";
  const ide = [
    [CO, "Máy ở phòng học không cho cài phần mềm, nhưng có trình duyệt và mạng.", "Colab chạy trên trình duyệt, không cần cài đặt."],
    [CO, "Laptop yếu, cần GPU miễn phí để huấn luyện thử một mạng nơ-ron nhỏ.", "Colab cho dùng GPU miễn phí, tuy không bảo đảm lúc nào cũng có."],
    [CO, "Hai bạn muốn mở chung một notebook qua link chia sẻ như Google Docs.", "Notebook Colab nằm trên Google Drive và chia sẻ được."],
    [CO, "Muốn chạy thử một notebook trên GitHub ngay trên điện thoại hoặc máy lạ.", "Colab mở được notebook từ GitHub trong trình duyệt."],
    [CO, "Notebook chạy trên máy chủ của Google, để yên lâu quá thì bị ngắt.", "Máy ảo của Colab bị xóa sau một thời gian không hoạt động."],
    [CO, "Tệp tải lên biến mất sau khi phiên làm việc kết thúc, trừ khi lưu vào Drive.", "Đó là đặc điểm của máy ảo tạm trong Colab."],
    [JL, "Dữ liệu mật không được rời khỏi máy, nhưng vẫn muốn viết code theo từng ô kèm ghi chú.", "JupyterLab chạy trên máy của bạn, dữ liệu không gửi đi đâu."],
    [JL, "Gõ một lệnh trong Anaconda Prompt, trình duyệt mở ra giao diện notebook từ localhost.", "JupyterLab là ứng dụng web chạy trên máy mình."],
    [JL, "Không có mạng, vẫn muốn viết notebook trên laptop đã cài Anaconda.", "JupyterLab chạy ngoại tuyến, còn Colab cần mạng."],
    [JL, "Mở nhiều notebook, tệp CSV và cửa sổ lệnh thành các thẻ cạnh nhau ngay trong trình duyệt, chạy trên máy mình.", "Đó là giao diện nhiều thẻ của JupyterLab."],
    [JL, "Sản phẩm thế hệ sau của Jupyter Notebook, thuộc Project Jupyter.", "JupyterLab do Project Jupyter phát triển."],
    [JL, "Viết báo cáo có code, biểu đồ, công thức xen kẽ rồi xuất HTML, dùng dữ liệu nằm trên ổ cứng.", "Notebook chạy trên máy phù hợp với việc này."],
    [SP, "Quen MATLAB, muốn có cửa sổ xem giá trị các biến ngay bên cạnh code.", "Spyder có Variable Explorer và bố cục gần giống MATLAB."],
    [SP, "Tìm IDE đi kèm Anaconda, viết bằng chính Python, hướng tới nhà khoa học.", "Spyder được viết bằng Python cho người làm khoa học."],
    [SP, "Bấm đúp vào một DataFrame trong Variable Explorer để xem như bảng Excel.", "Variable Explorer là tính năng nổi bật của Spyder."],
    [SP, "Chạy từng đoạn của tệp .py trong bảng điều khiển IPython, có sẵn sau khi cài Anaconda.", "Spyder chia tệp .py thành các ô và chạy từng ô."],
    [SP, "IDE mã nguồn mở cho phân tích dữ liệu, tên trùng với chữ con nhện viết khác đi.", "Spyder, viết tắt của Scientific Python Development Environment."],
    [SP, "Giao diện ba khung cố định: soạn tệp .py, xem biến, bảng điều khiển.", "Đó là bố cục mặc định của Spyder."],
    [PC, "Dự án có hàng chục tệp .py, cần đổi tên một hàm ở mọi nơi cùng lúc.", "PyCharm mạnh về tái cấu trúc mã trong dự án lớn."],
    [PC, "Sản phẩm của JetBrains, tính năng cốt lõi miễn phí, tính năng nâng cao cần gói Pro.", "Từ 2025, PyCharm gộp hai bản Community và Professional làm một."],
    [PC, "Xây dựng một ứng dụng web Python, cần gỡ lỗi, kiểm thử và quản lý Git trong cùng phần mềm.", "PyCharm hướng tới phát triển phần mềm."],
    [PC, "Khi mở dự án, phần mềm hỏi chọn Python Interpreter là môi trường conda nào.", "PyCharm gắn mỗi dự án với một trình thông dịch."],
    [PC, "Cần kiểm tra lỗi mã và gợi ý sửa trên toàn bộ dự án phần mềm nhiều thư mục.", "Phân tích mã toàn dự án là điểm mạnh của PyCharm."],
    [PC, "Phần mềm của cùng hãng làm ra IntelliJ IDEA.", "Đó là JetBrains."],
  ].map((r, i) => ({ id: "k-ide-" + (i + 1), a: r[0], q: r[1], why: r[2] }));

  /* A Anaconda, N Navigator và môi trường, C lệnh conda, G gói và pip, I IDE */
  const ontap = [
    ["A", "Anaconda là gì?", ["Bộ phân phối Python, R kèm gói khoa học", "Ngôn ngữ lập trình mới thay cho Python", "Hệ quản trị cơ sở dữ liệu quan hệ", "Dịch vụ lưu trữ và chia sẻ tệp trên mạng"], "Anaconda gom sẵn Python, conda, Navigator và nhiều gói khoa học."],
    ["A", "Anaconda Distribution khác Miniconda ở điểm nào?", ["Có sẵn Navigator và nhiều gói", "Chỉ chạy được trên Windows", "Không dùng được lệnh conda", "Không cài thêm gói mới được"], "Miniconda gọn hơn, chỉ có conda, Python và các gói phụ thuộc."],
    ["A", "Máy chỉ còn 3 GB trống mà vẫn cần conda. Nên cài gì?", ["Miniconda", "Anaconda Distribution", "PyCharm bản Pro", "Cả Anaconda và Miniconda"], "Anaconda Distribution cần khoảng 9,7 GB, Miniconda khoảng 900 MB."],
    ["A", "Khi cài Anaconda trên Windows, lựa chọn nào được khuyến nghị?", ["Just Me", "All Users", "Cài vào thư mục có dấu tiếng Việt", "Thêm Anaconda vào PATH"], "Just Me không cần quyền quản trị và ít gây xung đột."],
    ["A", "Vì sao nên tránh cài Anaconda vào thư mục có dấu cách hoặc dấu tiếng Việt?", ["Một số công cụ sẽ lỗi đường dẫn", "Windows sẽ tự xóa thư mục đó", "Giấy phép của Anaconda cấm việc này", "Tốc độ tải gói về bị giảm"], "Hãy dùng đường dẫn như C:\\anaconda3."],
    ["A", "Trường đại học dùng Anaconda để dạy học thì có phải trả phí không?", ["Không, dạy và học thì miễn phí", "Có, trả theo số lượng sinh viên", "Có, trả theo số lượng máy tính", "Chỉ miễn phí trong 30 ngày đầu"], "Doanh nghiệp từ 200 nhân viên trở lên thì cần giấy phép trả phí."],
    ["A", "Công cụ nào dùng dòng lệnh?", ["conda", "Anaconda Navigator", "Cửa sổ Variable Explorer", "Giao diện Colab"], "Navigator là giao diện đồ họa của cùng những việc đó."],
    ["A", "Trên Windows, sau khi cài Anaconda thì gõ lệnh conda ở đâu?", ["Anaconda Prompt", "Thanh địa chỉ của trình duyệt", "Ô tìm kiếm của Excel", "Notepad"], "Trên macOS và Linux thì dùng terminal."],
    ["N", "Môi trường (environment) gồm những gì?", ["Một phiên bản Python và một bộ gói", "Một tệp dữ liệu và một biểu đồ", "Một tài khoản và một mật khẩu", "Một màn hình và một bàn phím"], "Mỗi môi trường tách biệt với các môi trường khác."],
    ["N", "Vì sao nên tạo môi trường riêng cho từng dự án?", ["Để tránh xung đột phiên bản gói", "Để máy tính khởi động nhanh hơn", "Để dữ liệu tự sao lưu lên mạng", "Để không phải cài Python nữa"], "Dự án A cần numpy 1.26, dự án B cần numpy 2 vẫn sống chung trên một máy."],
    ["N", "Trong Navigator, muốn tạo môi trường mới thì vào đâu?", ["Thẻ Environments, bấm Create", "Thẻ Home, bấm Launch", "Thẻ Learning, chọn video", "Menu File, chọn Print"], "Sau đó đặt tên và chọn phiên bản Python."],
    ["N", "Trong Navigator, muốn tìm gói chưa cài thì chọn mục nào ở hộp thả xuống?", ["Not installed", "Installed", "Updatable", "Selected"], "Mặc định hộp này đang hiện các gói đã cài (Installed)."],
    ["N", "Tạo môi trường bằng conda thì có thấy trong Navigator không?", ["Có, Navigator dùng chính conda", "Không, hai bên hoàn toàn tách biệt", "Chỉ thấy khi mua bản trả phí", "Chỉ thấy khi dùng macOS"], "Navigator là giao diện của conda."],
    ["N", "Xóa một môi trường có ảnh hưởng đến các môi trường khác không?", ["Không, mỗi môi trường tách biệt", "Có, các môi trường khác mất gói", "Có, Python của base bị gỡ", "Có, phải cài lại Anaconda"], "Đây cũng là lý do nên thử nghiệm trong môi trường riêng."],
    ["N", "Vì sao không nên cài mọi thứ vào base?", ["base hỏng thì conda cũng hỏng", "base không cho cài thêm gói mới", "base chỉ chứa được tối đa 10 gói", "base bị xóa mỗi khi tắt máy"], "conda nằm trong base, nên giữ base gọn và ổn định."],
    ["N", "Đổi Python của dự án từ 3.9 lên 3.12, cách nào an toàn hơn?", ["Tạo môi trường mới với python=3.12", "Xóa Python trong base", "Sửa tên thư mục môi trường", "Cài đè Python từ python.org"], "Môi trường cũ vẫn còn để quay lại nếu có lỗi."],
    ["C", "Lệnh conda activate không kèm tên sẽ làm gì?", ["Chuyển về môi trường base", "Tạo một môi trường mới", "Báo lỗi và dừng lại", "Xóa môi trường hiện tại"], "Tương tự như gõ conda activate base."],
    ["C", "Trong kết quả conda info --envs, dấu * nghĩa là gì?", ["Môi trường đang hoạt động", "Môi trường bị lỗi", "Môi trường mới nhất", "Môi trường sắp bị xóa"], "Lệnh cài gói không kèm -n sẽ tác động lên môi trường này."],
    ["C", "Đang ở base, gõ conda install scipy. Gói được cài vào đâu?", ["base", "Môi trường tạo gần nhất", "Mọi môi trường", "Một môi trường mới tên scipy"], "Không có -n thì cài vào môi trường hiện tại."],
    ["C", "conda list và conda search khác nhau thế nào?", ["list xem gói trong máy, search tìm trong kho", "list tìm trong kho, search xem trong máy", "Hai lệnh giống hệt nhau", "list chỉ dùng cho pip"], "search cần kết nối mạng."],
    ["C", "Dấu nhắc lệnh hiện (HUE) C:\\Users>. Điều đó cho biết gì?", ["Đang ở môi trường HUE", "Đang ở thư mục HUE", "Đang cài gói tên HUE", "Tài khoản Windows tên HUE"], "Nhìn dấu nhắc trước khi cài gói để khỏi cài nhầm chỗ."],
    ["C", "Tham số -y trong conda install -y numpy có tác dụng gì?", ["Tự đồng ý, không hỏi lại y/n", "Chọn bản numpy theo năm", "Cài vào mọi môi trường", "Chỉ xem trước, chưa cài"], "Dùng khi đã chắc chắn, vì conda sẽ không dừng lại để hỏi."],
    ["C", "Khi tạo môi trường mà không ghi python=..., conda sẽ làm gì nếu có gói cần Python?", ["Tự chọn một bản Python phù hợp", "Luôn cài Python 2.7 cho an toàn", "Dùng chung Python của môi trường base", "Báo lỗi và dừng lại giữa chừng"], "Muốn chắc chắn thì ghi rõ, ví dụ python=3.12."],
    ["C", "Hai cách viết nào tương đương?", ["-n HUE và --name HUE", "-c HUE và --name HUE", "-y HUE và --name HUE", "-e HUE và --name HUE"], "-n là dạng viết tắt của --name."],
    ["G", "Gói (package) là gì?", ["Tập hợp các module có liên quan", "Tệp dữ liệu CSV đã làm sạch", "Bản cập nhật của hệ điều hành", "Mẫu biểu đồ đã được vẽ sẵn"], "Ví dụ NumPy, pandas, scikit-learn."],
    ["G", "Tên gói và tên khi import có luôn giống nhau không?", ["Không, ví dụ Pillow và PIL", "Có, luôn luôn giống nhau", "Chỉ khác khi dùng Windows", "Chỉ khác khi dùng conda"], "Tương tự: scikit-learn và sklearn, opencv-python và cv2."],
    ["G", "pip lấy gói từ đâu?", ["PyPI", "Google Drive", "Kênh mặc định của conda", "UCI Repository"], "PyPI là kho gói chính thức của cộng đồng Python."],
    ["G", "Nên cài gói bằng conda hay pip trước trong một môi trường conda?", ["conda trước, thiếu gì mới dùng pip", "pip trước, thiếu gì mới dùng conda", "Luôn cài xen kẽ từng gói một", "Chỉ được dùng một trong hai"], "Dùng conda sau pip dễ làm lệch các gói pip đã cài."],
    ["G", "Kênh (channel) trong conda là gì?", ["Nơi lưu các gói để conda tải", "Cửa sổ dòng lệnh của conda", "Tên gọi khác của môi trường", "Tài khoản của người dùng"], "Ví dụ kênh mặc định và conda-forge."],
    ["G", "Slide cũ có lệnh conda install scipy=0.15.0. Vì sao nay chạy bị lỗi?", ["Bản 0.15.0 quá cũ, kho không còn", "scipy đã ngừng phát triển từ lâu", "conda đã bỏ lệnh install", "Phải viết hoa thành SciPy"], "Chọn phiên bản còn trong kho, xem bằng conda search scipy."],
    ["G", "Cài scikit-learn thì thấy numpy và scipy cũng được cài theo. Vì sao?", ["Chúng là gói phụ thuộc", "conda cài nhầm", "Máy bị nhiễm virus", "Đó là quảng cáo kèm theo"], "Trình quản lý gói tự cài những gì scikit-learn cần."],
    ["G", "Muốn người khác chạy lại được bài của mình, nên gửi kèm gì?", ["Danh sách gói và phiên bản", "Ảnh chụp màn hình code", "Mật khẩu máy tính", "Tệp cài Windows"], "Có thể xuất bằng conda env export hoặc pip freeze."],
    ["I", "Notebook khác tệp .py ở điểm nào?", ["Kết quả hiện ngay dưới từng ô code", "Chạy nhanh gấp nhiều lần tệp .py", "Không cần cài Python vẫn chạy được", "Không lưu được code vào ổ cứng"], "Tệp notebook có đuôi .ipynb."],
    ["I", "Chạy các ô của notebook không theo thứ tự có rủi ro gì?", ["Kết quả khó lặp lại", "Tệp notebook tự xóa", "Python bị gỡ khỏi máy", "Không có rủi ro nào"], "Biến có thể còn giữ giá trị cũ. Trước khi nộp bài, hãy chạy lại từ đầu bằng Restart and Run All."],
    ["I", "Tệp tải lên máy ảo của Colab sẽ ra sao khi phiên kết thúc?", ["Mất, nếu chưa lưu vào Drive", "Được tự động gửi về email", "Còn mãi trên máy ảo đó", "Tự chuyển sang GitHub"], "Kết nối Google Drive nếu cần giữ lại."],
    ["I", "Phát biểu nào về Colab bản miễn phí là đúng?", ["GPU không bảo đảm lúc nào cũng có", "Chạy liên tục không giới hạn", "Phải cài Anaconda trước", "Chỉ dùng được trên Windows"], "Google không cam kết tài nguyên cho bản miễn phí."],
    ["I", "IDE giúp gì cho người viết code?", ["Soạn, chạy, gỡ lỗi ở cùng một nơi", "Tự thu thập dữ liệu trên mạng", "Thay thế trình thông dịch Python", "Bảo đảm code luôn đúng"], "Tính năng thường có là tô màu mã, gợi ý và gỡ lỗi."],
    ["I", "Trong notebook, kernel là gì?", ["Tiến trình chạy các ô code", "Tệp chứa dữ liệu đầu vào", "Ô ghi chú bằng văn bản", "Nút lưu tệp notebook"], "Chọn đúng kernel nghĩa là chọn đúng môi trường."],
    ["I", "Muốn dùng môi trường HUE trong JupyterLab thì cần gì?", ["Chọn kernel thuộc môi trường HUE", "Đổi tên notebook thành HUE", "Đặt tệp dữ liệu trong thư mục HUE", "Cài lại hệ điều hành"], "Môi trường đó cần có gói ipykernel hoặc jupyterlab."],
    ["I", "Bài tập nhỏ trên lớp, máy lạ, chỉ có trình duyệt. Chọn công cụ nào?", ["Google Colab", "Spyder", "PyCharm", "Anaconda Navigator"], "Ba công cụ còn lại đều phải cài lên máy."],
  ].map((r, i) => ({ id: "k-ontap-" + (i + 1), sec: r[0], q: r[1], o: r[2], a: r[2][0], why: r[3] }));

  const sinh = {
    "t-tao": "Chọn lệnh tạo môi trường", "t-cai": "Chọn lệnh cài gói vào môi trường khác", "t-ban": "Chọn lệnh cài đúng phiên bản", "t-dau": "Biết gói được cài vào đâu", "t-khop": "Phiên bản nào khớp với yêu cầu",
    "m-ver": "Gõ lệnh: xem phiên bản conda", "m-envs": "Gõ lệnh: liệt kê môi trường", "m-create": "Gõ lệnh: tạo môi trường với Python cho trước", "m-act": "Gõ lệnh: kích hoạt môi trường", "m-inst": "Gõ lệnh: cài gói vào môi trường đang mở",
    "m-instn": "Gõ lệnh: cài gói vào môi trường khác", "m-spec": "Gõ lệnh: cài đúng phiên bản", "m-listn": "Gõ lệnh: xem gói của môi trường khác", "m-search": "Gõ lệnh: tìm phiên bản trong kho", "m-pip": "Gõ lệnh: cài gói conda không có", "m-upd": "Gõ lệnh: cập nhật gói",
    "m-rm": "Gõ lệnh: xóa môi trường", "m-back": "Gõ lệnh: quay về base", "m-cv2": "Gõ lệnh: cài gói để dùng cv2", "m-pkgs": "Gõ lệnh: tạo môi trường có sẵn gói", "m-py": "Gõ lệnh: xem phiên bản Python" };

  (window.KPDL = window.KPDL || {})[2] = { title: "Chương 2", acts: ACTS, thuatngu, chonlenh, loi, ide, ontap, sinh, G, M, Q, I, JL, SP, PC, CO };
})();
