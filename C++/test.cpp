#include <iostream>
using namespace std;

int main() {
    cout << "Hello Fedora C++" << endl;
    int a= 10;
    double b = 3.14;
    char c = 'A';
    string s = "你好";
    bool ok = true;
    cout << a << b << c << s << ok << endl;
    int x;
    cin >> x;
    cout << "輸入了" << x << endl;
    int age = 14;
    if(age < 18){
        cout << "未成年" << endl;
    }else if (age == 18){
        cout << "剛成年" << endl;
    }else{
        cout << "成年" << endl;
    }
    for(int i = 1; i <= 10; i++){
        cout << i << endl;
    }
    return 0;
}
