#include<bits/stdc++.h>
using namespace std;
struct Vec {
 float r,g,b;
 Vec operator*(float f)const{return {r*f,g*f,b*f};}
 Vec operator+(Vec q)const{return {r+q.r,g+q.g,b+q.b};}
};
const int W=3600,H=1350;
using Buf=vector<Vec>;
Buf pixels(W*H);
void point(float x,float y,Vec c) {
 int a=x,b=y;
 if(a<0||a>=W-1||b<0||b>=H-1)return;
 float u=x-a,v=y-b;
 auto p=&pixels[a+W*b];
 p[0]=p[0]+c*((1-u)*(1-v));p[1]=p[1]+c*(u*(1-v));p[W]=p[W]+c*((1-u)*v);p[W+1]=p[W+1]+c*(u*v);
}
mt19937 mt(73465);
float rand1(){return mt()/4294967296.;}
float gauss(){static normal_distribution<float>d;return d(mt);}
float sat(float v){return min(1.f,max(0.f,v));}
Vec mix(Vec a,Vec b,float t){t=sat(t);return a*(1-t)+b*t;}
void addBlur(Buf&result,int w,float amount){
 Buf a=pixels,b(W*H);
 for(int j=0;j<3;j++){
 for(int y=0;y<H;y++){
 Vec s={};
 for(int x=-w;x<W;x++){
 if(x+w<W)s=s+a[x+w+y*W];
 if(x>w)s=s+a[x-w-1+y*W]*(-1);
 if(x>=0)b[x+y*W]=s*(1.f/(2*w+1));
 }}
 for(int x=0;x<W;x++){
 Vec s={};for(int y=-w;y<H;y++){
 if(y+w<H)s=s+b[x+(y+w)*W];
 if(y>w)s=s+b[x+(y-w-1)*W]*(-1);
 if(y>=0)a[x+y*W]=s*(1.f/(2*w+1));
 }}
 }
 for(int i=0;i<W*H;i++)result[i]=result[i]+a[i]*amount;
}
int main(){
for (int j=0;j<1850;j++){
 float u=2*rand1()-1, v=gauss()*.07,spin=0;
 int band=j%5;
 if(band==1||band==2){v=gauss()*.028+.78;u*=.85;}
 if(band==3){v=gauss()*.05-.66;u*=.8;}
 bool dust=(band==4);
 if(dust){v=gauss()*.82;u=gauss()*.93;}
 float phase=rand1()*6.28, strength=.012+1.45*pow(rand1(),8), twist=gauss()*.12;
 float lastX=0,lastY=0;
 int steps=dust?80:15000;
 for(int k=0;k<=steps;k++){
 float t=6.2831853*(k+phase)/steps, c=cos(t),s=sin(t),d=sin(2*t),e=cos(2*t);
 float a=3*t+.57+twist, f=cos(a)*u+sin(a)*v, g=cos(a)*v-sin(a)*u;
 float x=1280*s, y=-355*d-67*s+25*e;
 float dx=1280*c,dy=-710*e-67*c-50*d, len=sqrt(dx*dx+dy*dy);
 float w=151+40*c+23*d;
 x+=f*w*dy/len+g*60;
 y-=f*w*dx/len+g*40;
 x+=W*.5; y+=H*.5;
 float l=.56+.47*s+.12*g+.075*f;
 Vec color=mix({.016,.76,1.48},{.063,.25,1.15},l*2.7);
 color=mix(color,{.44,.16,1.26},(l-.38)*3.1);
 color=mix(color,{1.04,.195,.82},(l-.68)*3.3);
 color=mix(color,{1.1,.53,.26},(l-.94)*4);
 float beam=.043+1.24*pow(abs(sin(3*t+g*.72+.34*f+.6)),6)+.25*pow(abs(sin(t*7-g)),12);
 float lit=beam*(1+.92*cos(t*5+u*.88+v+phase))*(.55+.45*c*c);
 if(c<0)lit*=.17+.78*abs(s);
 if(dust){float mag=pow(rand1(),12)*2+.02; if(rand1()<.015)mag*=10;point(x,y,color*mag); if(mag>2)for(int r=-3;r<=3;r++){point(x+r,y,color*(mag*.38/(1+r*r)));point(x,y+r,color*(mag*.38/(1+r*r)));}}
 else if(k){float distance=hypot(lastX-x,lastY-y);point(x,y,color*(lit*strength*distance*(.67+rand1()*.67)));}
 lastX=x;lastY=y;
 }
}
Buf result=pixels;
addBlur(result,2,.65);addBlur(result,9,.44);addBlur(result,38,.51);addBlur(result,120,.58);
cout<<"P6\n"<<W<<" "<<H<<"\n255\n";
for(int i=0;i<W*H;i++){
 auto p=result[i];float fade=sat(min({i%W,W-1-i%W,i/W,H-1-i/W})/135.f);
 for(float v:{p.r,p.g,p.b})cout.put(255*sat((1-exp(-max(0.f,v)*1.28))*fade));
}
}
