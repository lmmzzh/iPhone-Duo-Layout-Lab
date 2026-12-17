#import <UIKit/UIKit.h>

@interface SkyCard : UIView
@property(nonatomic, strong) UIView *planet;
@end

@implementation SkyCard
- (instancetype)initWithFrame:(CGRect)frame {
    if ((self = [super initWithFrame:frame])) {
        _planet = [UIView new];
        _planet.backgroundColor = UIColor.systemTealColor;
        [self addSubview:_planet];
    }
    return self;
}
- (void)layoutSubviews {
    [super layoutSubviews];
    CGRect safe = self.safeAreaLayoutGuide.layoutFrame;
    CGFloat width = MIN(560, CGRectGetWidth(safe));
    self.planet.frame = CGRectMake(CGRectGetMidX(safe) - width / 2,
                                   CGRectGetMinY(safe), width, CGRectGetHeight(safe));
}
@end
